import http from "node:http";
import { randomUUID } from "node:crypto";
import mqtt from "mqtt";
import postgres from "postgres";

const port = Number(process.env.PORT || 3100);
const sql = postgres(process.env.DATABASE_URL, { max: 5 });
const tenantId = "00000000-0000-4000-8000-000000000001";
const gatewayId = "00000000-0000-4000-8000-000000000010";
const tankId = "00000000-0000-4000-8000-000000000101";
const pumpId = "00000000-0000-4000-8000-000000000102";
const automationId = "00000000-0000-4000-8000-000000000201";
let tankLevel = 38;
let pumpRunning = true;
let rpm = 1420;
let automationEnabled = true;
let overrideUntil = 0;

const broker = mqtt.connect(process.env.MQTT_URL, {
  username: process.env.MQTT_USERNAME,
  password: process.env.MQTT_PASSWORD,
  clientId: `farmpilot-control-${randomUUID()}`,
  reconnectPeriod: 2000,
});

async function init() {
  await sql`create table if not exists tenants (id uuid primary key, name text not null, created_at timestamptz not null default now())`;
  await sql`create table if not exists gateways (id uuid primary key, tenant_id uuid not null references tenants(id), name text not null, serial text not null unique, status text not null, last_seen timestamptz, registration_code text)`;
  await sql`create table if not exists devices (id uuid primary key, tenant_id uuid not null references tenants(id), gateway_id uuid references gateways(id), name text not null, kind text not null, source text not null, protocol text not null, state jsonb not null default '{}'::jsonb, last_seen timestamptz)`;
  await sql`create table if not exists automations (id uuid primary key, tenant_id uuid not null references tenants(id), name text not null, enabled boolean not null default false, definition jsonb not null, deployed_at timestamptz)`;
  await sql`create table if not exists telemetry (id bigserial primary key, tenant_id uuid not null, device_id uuid not null, payload jsonb not null, recorded_at timestamptz not null default now())`;
  await sql`create table if not exists commands (id uuid primary key, tenant_id uuid not null, device_id uuid not null, command text not null, payload jsonb not null, status text not null, source text not null, created_at timestamptz not null default now(), acknowledged_at timestamptz)`;
  await sql`create table if not exists audit_events (id bigserial primary key, tenant_id uuid not null, event_type text not null, message text not null, metadata jsonb not null default '{}'::jsonb, created_at timestamptz not null default now())`;
  await sql`create table if not exists build_projects (id uuid primary key, tenant_id uuid not null, name text not null, definition jsonb not null, status text not null, deployed_at timestamptz, created_at timestamptz not null default now())`;
  await sql`create table if not exists camera_pairings (id uuid primary key, tenant_id uuid not null, code text not null unique, status text not null, expires_at timestamptz not null, created_at timestamptz not null default now())`;
  await sql`create table if not exists camera_frames (pairing_id uuid primary key references camera_pairings(id), content bytea not null, device_id text, captured_at timestamptz not null default now())`;
  await sql`create table if not exists device_commands (id uuid primary key, pairing_id uuid not null references camera_pairings(id), capability text not null, value jsonb not null, status text not null, created_at timestamptz not null default now(), acknowledged_at timestamptz)`;
  await sql`insert into tenants (id,name) values (${tenantId},'McKenzie Acres') on conflict (id) do nothing`;
  await sql`insert into gateways (id,tenant_id,name,serial,status,last_seen) values (${gatewayId},${tenantId},'Farm Gateway','FP-GW-DEMO-001','online',now()) on conflict (id) do update set status='online',last_seen=now()`;
  await sql`insert into devices (id,tenant_id,gateway_id,name,kind,source,protocol,state,last_seen) values (${tankId},${tenantId},${gatewayId},'House tank','tank_level','FarmPilot','LoRa',${sql.json({ level: tankLevel })},now()),(${pumpId},${tenantId},${gatewayId},'Pump 1','pump_controller','BYO','Modbus via gateway',${sql.json({ running: pumpRunning, rpm })},now()) on conflict (id) do nothing`;
  await sql`insert into automations (id,tenant_id,name,enabled,definition,deployed_at) values (${automationId},${tenantId},'Keep house tank full',true,${sql.json({ when: { device: tankId, below: 40 }, then: { device: pumpId, command: "start", rpm: 1420 }, until: { above: 95 } })},now()) on conflict (id) do nothing`;
  const [tank] = await sql`select state from devices where id=${tankId}`;
  const [pump] = await sql`select state from devices where id=${pumpId}`;
  const [automation] =
    await sql`select enabled from automations where id=${automationId}`;
  tankLevel = Number(tank?.state?.level ?? tankLevel);
  pumpRunning = Boolean(pump?.state?.running ?? pumpRunning);
  rpm = Number(pump?.state?.rpm ?? rpm);
  automationEnabled = Boolean(automation?.enabled ?? true);
}

broker.on("connect", () =>
  broker.subscribe(`farmpilot/${tenantId}/${gatewayId}/command`),
);
broker.on("message", async (_topic, data) => {
  try {
    const message = JSON.parse(data.toString());
    if (message.command === "start") {
      pumpRunning = true;
      rpm = Number(message.rpm || 1420);
    }
    if (message.command === "stop") pumpRunning = false;
    if (message.source === "manual")
      overrideUntil = Date.now() + 30 * 60 * 1000;
    await sql`update devices set state=${sql.json({ running: pumpRunning, rpm })},last_seen=now() where id=${pumpId}`;
    await sql`update commands set status='acknowledged',acknowledged_at=now() where id=${message.id}`;
    await sql`insert into audit_events (tenant_id,event_type,message,metadata) values (${tenantId},'command_ack',${`Pump ${pumpRunning ? "started" : "stopped"} at gateway`},${sql.json({ commandId: message.id, source: message.source })})`;
    broker.publish(
      `farmpilot/${tenantId}/${gatewayId}/ack`,
      JSON.stringify({
        id: message.id,
        status: "acknowledged",
        running: pumpRunning,
        rpm,
      }),
    );
  } catch (error) {
    console.error("command", error);
  }
});

async function tick() {
  if (automationEnabled && Date.now() > overrideUntil) {
    if (tankLevel < 40) pumpRunning = true;
    if (tankLevel >= 95) pumpRunning = false;
  }
  tankLevel = Math.max(
    0,
    Math.min(100, tankLevel + (pumpRunning ? 0.8 : -0.12)),
  );
  const telemetry = {
    tankLevel: Number(tankLevel.toFixed(1)),
    pumpRunning,
    rpm: pumpRunning ? rpm : 0,
    signal: -72,
    battery: 87,
    at: new Date().toISOString(),
  };
  broker.publish(
    `farmpilot/${tenantId}/${gatewayId}/telemetry`,
    JSON.stringify(telemetry),
  );
  await sql.begin(async (tx) => {
    await tx`update gateways set status='online',last_seen=now() where id=${gatewayId}`;
    await tx`update devices set state=${tx.json({ level: telemetry.tankLevel })},last_seen=now() where id=${tankId}`;
    await tx`update devices set state=${tx.json({ running: pumpRunning, rpm: telemetry.rpm })},last_seen=now() where id=${pumpId}`;
    await tx`insert into telemetry (tenant_id,device_id,payload) values (${tenantId},${tankId},${tx.json({ level: telemetry.tankLevel, signal: -72 })}),(${tenantId},${pumpId},${tx.json({ running: pumpRunning, rpm: telemetry.rpm })})`;
  });
}

function json(res, status, body) {
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "x-content-type-options": "nosniff",
  });
  res.end(JSON.stringify(body));
}
async function body(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  return JSON.parse(Buffer.concat(chunks).toString() || "{}");
}
async function bytes(req, limit = 500000) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limit) throw new Error("Frame too large");
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

const server = http.createServer(async (req, res) => {
  try {
    if (req.url === "/health") return json(res, 200, { ok: true });
    if (req.url === "/api/live" && req.method === "GET") {
      const [gateway] =
        await sql`select id,name,serial,status,last_seen from gateways where id=${gatewayId}`;
      const currentDevices =
        await sql`select id,name,kind,source,protocol,state,last_seen from devices where tenant_id=${tenantId} order by name`;
      const [automation] =
        await sql`select id,name,enabled,deployed_at,definition from automations where id=${automationId}`;
      const audit =
        await sql`select id,event_type,message,metadata,created_at from audit_events where tenant_id=${tenantId} order by created_at desc limit 8`;
      const commands =
        await sql`select id,command,status,source,created_at,acknowledged_at from commands where tenant_id=${tenantId} order by created_at desc limit 5`;
      return json(res, 200, {
        tenant: { id: tenantId, name: "McKenzie Acres" },
        gateway,
        devices: currentDevices,
        automation,
        audit,
        commands,
        trial: true,
      });
    }
    if (req.url === "/api/live/command" && req.method === "POST") {
      const input = await body(req);
      if (!["start", "stop"].includes(input.command))
        return json(res, 400, { error: "Unsupported command" });
      const id = randomUUID();
      await sql`insert into commands (id,tenant_id,device_id,command,payload,status,source) values (${id},${tenantId},${pumpId},${input.command},${sql.json({ rpm: Number(input.rpm || 1420) })},'queued','manual')`;
      await sql`insert into audit_events (tenant_id,event_type,message,metadata) values (${tenantId},'manual_override',${`Manual ${input.command} requested`},${sql.json({ commandId: id })})`;
      broker.publish(
        `farmpilot/${tenantId}/${gatewayId}/command`,
        JSON.stringify({
          id,
          command: input.command,
          rpm: Number(input.rpm || 1420),
          source: "manual",
        }),
        { qos: 1 },
      );
      return json(res, 202, { id, status: "queued" });
    }
    if (req.url === "/api/live/automation" && req.method === "POST") {
      const input = await body(req);
      automationEnabled = Boolean(input.enabled);
      await sql`update automations set enabled=${automationEnabled},deployed_at=now() where id=${automationId}`;
      await sql`insert into audit_events (tenant_id,event_type,message) values (${tenantId},'automation_deployed',${automationEnabled ? "Tank refill automation deployed" : "Tank refill automation paused"})`;
      return json(res, 200, { enabled: automationEnabled });
    }
    if (req.url === "/api/live/gateway/register" && req.method === "POST") {
      const code = `FP-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
      await sql`update gateways set registration_code=${code} where id=${gatewayId}`;
      await sql`insert into audit_events (tenant_id,event_type,message,metadata) values (${tenantId},'gateway_registration','Gateway registration code issued',${sql.json({ code })})`;
      return json(res, 201, { code, expiresIn: 600 });
    }
    if (req.url === "/api/live/project" && req.method === "POST") {
      const input = await body(req);
      const id = randomUUID();
      await sql`insert into build_projects (id,tenant_id,name,definition,status,deployed_at) values (${id},${tenantId},${String(input.name || "Custom farm tool")},${sql.json(input)},'deployed',now())`;
      await sql`insert into audit_events (tenant_id,event_type,message,metadata) values (${tenantId},'project_deployed',${`${String(input.name || "Custom farm tool")} deployed`},${sql.json({ projectId: id, parts: input.parts || [] })})`;
      return json(res, 201, { id, status: "deployed" });
    }
    if (req.url === "/api/live/camera/register" && req.method === "POST") {
      const id = randomUUID();
      const code = `CAM-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
      await sql`insert into camera_pairings (id,tenant_id,code,status,expires_at) values (${id},${tenantId},${code},'pending',now()+interval '30 minutes')`;
      await sql`insert into audit_events (tenant_id,event_type,message,metadata) values (${tenantId},'camera_pairing','ESP32-CAM pairing code issued',${sql.json({ pairingId: id })})`;
      return json(res, 201, {
        code,
        expiresIn: 1800,
        profile: "ai-thinker-ov2640",
      });
    }
    if (
      req.url?.startsWith("/api/live/camera/frame") &&
      req.method === "POST"
    ) {
      const url = new URL(req.url, "http://control");
      const code = url.searchParams.get("code");
      const [pairing] =
        await sql`select id from camera_pairings where code=${code || ""} and (expires_at>now() or status='connected')`;
      if (!pairing)
        return json(res, 401, { error: "Invalid or expired pairing code" });
      const frame = await bytes(req);
      if (!frame.length) return json(res, 400, { error: "Empty frame" });
      await sql`insert into camera_frames (pairing_id,content,device_id,captured_at) values (${pairing.id},${frame},${String(req.headers["x-farmpilot-device"] || "esp32-cam")},now()) on conflict (pairing_id) do update set content=excluded.content,device_id=excluded.device_id,captured_at=now()`;
      await sql`update camera_pairings set status='connected' where id=${pairing.id}`;
      return json(res, 202, { status: "received" });
    }
    if (
      req.url?.startsWith("/api/live/camera/latest") &&
      req.method === "GET"
    ) {
      const [frame] =
        await sql`select f.content,f.captured_at from camera_frames f join camera_pairings p on p.id=f.pairing_id where p.tenant_id=${tenantId} order by f.captured_at desc limit 1`;
      if (!frame) return json(res, 404, { error: "No camera frame received" });
      res.writeHead(200, {
        "content-type": "image/jpeg",
        "cache-control": "no-store",
        "x-captured-at": frame.captured_at.toISOString(),
      });
      return res.end(frame.content);
    }
    if (req.url === "/api/live/camera/control" && req.method === "POST") {
      const input = await body(req);
      const [pairing] =
        await sql`select id from camera_pairings where tenant_id=${tenantId} and status='connected' order by created_at desc limit 1`;
      if (!pairing) return json(res, 409, { error: "No connected ESP32-CAM" });
      const id = randomUUID();
      const on = Boolean(input.on);
      await sql`insert into device_commands (id,pairing_id,capability,value,status) values (${id},${pairing.id},'digital_output',${sql.json({ pin: 4, on, name: "Work light" })},'queued')`;
      await sql`insert into audit_events (tenant_id,event_type,message,metadata) values (${tenantId},'device_control',${`Work light ${on ? "on" : "off"} requested`},${sql.json({ commandId: id, pin: 4 })})`;
      return json(res, 202, { id, status: "queued", pin: 4, on });
    }
    if (
      req.url?.startsWith("/api/live/camera/command") &&
      req.method === "GET"
    ) {
      const url = new URL(req.url, "http://control");
      const code = url.searchParams.get("code");
      const [command] =
        await sql`select c.id,c.capability,c.value from device_commands c join camera_pairings p on p.id=c.pairing_id where p.code=${code || ""} and p.status='connected' and c.status='queued' order by c.created_at limit 1`;
      return json(res, 200, command || { command: null });
    }
    if (req.url?.startsWith("/api/live/camera/ack") && req.method === "POST") {
      const url = new URL(req.url, "http://control");
      const code = url.searchParams.get("code");
      const input = await body(req);
      const updated =
        await sql`update device_commands c set status='acknowledged',acknowledged_at=now() from camera_pairings p where c.pairing_id=p.id and p.code=${code || ""} and c.id=${String(input.id || "00000000-0000-0000-0000-000000000000")} returning c.id`;
      return json(res, updated.length ? 200 : 404, {
        status: updated.length ? "acknowledged" : "not_found",
      });
    }
    return json(res, 404, { error: "Not found" });
  } catch (error) {
    console.error(error);
    return json(res, 500, { error: "FarmPilot control service error" });
  }
});

await init();
await tick();
setInterval(() => tick().catch(console.error), 5000);
server.listen(port, "0.0.0.0", () =>
  console.log(`FarmPilot control service listening on ${port}`),
);
