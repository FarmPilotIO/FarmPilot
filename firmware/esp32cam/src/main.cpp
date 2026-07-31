#include <Arduino.h>
#include <WiFi.h>
#include <WiFiClientSecure.h>
#include <HTTPClient.h>
#include <Preferences.h>
#include <WiFiManager.h>
#include "esp_camera.h"

#define PWDN_GPIO_NUM 32
#define RESET_GPIO_NUM -1
#define XCLK_GPIO_NUM 0
#define SIOD_GPIO_NUM 26
#define SIOC_GPIO_NUM 27
#define Y9_GPIO_NUM 35
#define Y8_GPIO_NUM 34
#define Y7_GPIO_NUM 39
#define Y6_GPIO_NUM 36
#define Y5_GPIO_NUM 21
#define Y4_GPIO_NUM 19
#define Y3_GPIO_NUM 18
#define Y2_GPIO_NUM 5
#define VSYNC_GPIO_NUM 25
#define HREF_GPIO_NUM 23
#define PCLK_GPIO_NUM 22

Preferences preferences;
String pairingCode;
unsigned long lastUpload = 0;
unsigned long lastCommandCheck = 0;

bool startCamera() {
  camera_config_t config{};
  config.ledc_channel = LEDC_CHANNEL_0; config.ledc_timer = LEDC_TIMER_0;
  config.pin_d0 = Y2_GPIO_NUM; config.pin_d1 = Y3_GPIO_NUM; config.pin_d2 = Y4_GPIO_NUM; config.pin_d3 = Y5_GPIO_NUM;
  config.pin_d4 = Y6_GPIO_NUM; config.pin_d5 = Y7_GPIO_NUM; config.pin_d6 = Y8_GPIO_NUM; config.pin_d7 = Y9_GPIO_NUM;
  config.pin_xclk = XCLK_GPIO_NUM; config.pin_pclk = PCLK_GPIO_NUM; config.pin_vsync = VSYNC_GPIO_NUM; config.pin_href = HREF_GPIO_NUM;
  config.pin_sccb_sda = SIOD_GPIO_NUM; config.pin_sccb_scl = SIOC_GPIO_NUM; config.pin_pwdn = PWDN_GPIO_NUM; config.pin_reset = RESET_GPIO_NUM;
  config.xclk_freq_hz = 20000000; config.pixel_format = PIXFORMAT_JPEG;
  config.frame_size = psramFound() ? FRAMESIZE_SVGA : FRAMESIZE_VGA;
  config.jpeg_quality = psramFound() ? 12 : 15; config.fb_count = psramFound() ? 2 : 1; config.grab_mode = CAMERA_GRAB_LATEST;
  return esp_camera_init(&config) == ESP_OK;
}

void uploadFrame() {
  camera_fb_t *frame = esp_camera_fb_get();
  if (!frame) return;
  WiFiClientSecure secure;
  secure.setInsecure(); // Trial only: replace with the FarmPilot CA before production.
  HTTPClient http;
  String url = "https://150.107.74.239/api/live/camera/frame?code=" + pairingCode;
  if (http.begin(secure, url)) {
    http.addHeader("Content-Type", "image/jpeg");
    http.addHeader("X-FarmPilot-Device", WiFi.macAddress());
    int status = http.POST(frame->buf, frame->len);
    Serial.printf("Snapshot upload: %d (%u bytes)\n", status, frame->len);
    http.end();
  }
  esp_camera_fb_return(frame);
}

String jsonField(const String &json, const String &name) {
  int start=json.indexOf("\""+name+"\":"); if(start<0) return ""; start+=name.length()+3;
  while(start<(int)json.length()&&(json[start]==' '||json[start]=='\"')) start++;
  int end=start; while(end<(int)json.length()&&json[end]!='\"'&&json[end]!=','&&json[end]!='}') end++;
  return json.substring(start,end);
}

void pollCommand() {
  WiFiClientSecure secure; secure.setInsecure(); HTTPClient http;
  String base="https://150.107.74.239/api/live/camera/";
  if(!http.begin(secure,base+"command?code="+pairingCode)) return;
  int status=http.GET(); String response=http.getString(); http.end();
  if(status!=200||response.indexOf("\"id\"")<0) return;
  String id=jsonField(response,"id"); String pin=jsonField(response,"pin"); String on=jsonField(response,"on");
  if(pin=="4") { digitalWrite(4,on=="true"?HIGH:LOW); Serial.printf("Work light: %s\n",on=="true"?"ON":"OFF"); }
  if(http.begin(secure,base+"ack?code="+pairingCode)) { http.addHeader("Content-Type","application/json"); http.POST("{\"id\":\""+id+"\"}"); http.end(); }
}

void setup() {
  Serial.begin(115200);
  preferences.begin("farmpilot", false);
  pairingCode = preferences.getString("pairing", "");
  WiFiManager manager;
  WiFiManagerParameter pairing("pairing", "FarmPilot camera pairing code", pairingCode.c_str(), 20);
  manager.addParameter(&pairing);
  manager.setConfigPortalTimeout(300);
  if (!manager.autoConnect("FarmPilot-Camera")) ESP.restart();
  pairingCode = pairing.getValue();
  preferences.putString("pairing", pairingCode);
  if (!startCamera()) { Serial.println("Camera initialization failed"); delay(3000); ESP.restart(); }
  pinMode(4,OUTPUT); digitalWrite(4,LOW);
  uploadFrame();
}

void loop() {
  if (WiFi.status() == WL_CONNECTED && millis() - lastUpload >= 15000) { lastUpload = millis(); uploadFrame(); }
  if (WiFi.status() == WL_CONNECTED && millis() - lastCommandCheck >= 2000) { lastCommandCheck = millis(); pollCommand(); }
  delay(100);
}
