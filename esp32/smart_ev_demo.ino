#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>
#include <Wire.h>
#include <LiquidCrystal_I2C.h>

// CHANGE THESE VALUES BEFORE UPLOADING:
const char* WIFI_SSID = "YOUR_WIFI_NAME";
const char* WIFI_PASSWORD = "YOUR_WIFI_PASSWORD";
// Use your computer's LAN IP, not localhost (example: http://192.168.1.10:8000)
const char* API_BASE = "http://192.168.1.10:8000";

const int LED_PIN = 26;
const int SOLAR_ADC_PIN = 34;
const int LCD_SDA_PIN = 21;
const int LCD_SCL_PIN = 22;

// Many LCD backpacks use 0x27; if blank, check the module's address (often 0x3F).
LiquidCrystal_I2C lcd(0x27, 16, 2);

unsigned long lastPoll = 0;
unsigned long lastTelemetry = 0;
bool sessionActive = false;
String tariffMode = "normal";
float tariffRate = 6.0;
float solarVoltage = 0.0;

float readSolarVoltage() {
  // Divider: panel+ -> 10k -> ADC; ADC -> 10k -> GND; panel- -> GND.
  // Divider ratio is 2.0. Calibrate using a multimeter for better accuracy.
  int raw = analogRead(SOLAR_ADC_PIN);
  float adcVoltage = (raw / 4095.0) * 3.3;
  return adcVoltage * 2.0;
}

void showLCD() {
  lcd.clear();
  if (sessionActive) {
    lcd.setCursor(0, 0);
    lcd.print("CHARGING ACTIVE");
  } else {
    lcd.setCursor(0, 0);
    lcd.print("EV CHARGER READY");
  }
  lcd.setCursor(0, 1);
  lcd.print("Rate:");
  lcd.print(tariffRate, 0);
  lcd.print(" V:");
  lcd.print(solarVoltage, 1);
}

void pollBackend() {
  if (WiFi.status() != WL_CONNECTED) return;
  HTTPClient http;
  String url = String(API_BASE) + "/api/device/state";
  http.begin(url);
  http.setTimeout(2500);
  int code = http.GET();
  if (code == HTTP_CODE_OK) {
    String payload = http.getString();
    StaticJsonDocument<512> doc;
    DeserializationError err = deserializeJson(doc, payload);
    if (!err) {
      sessionActive = doc["session_active"] | false;
      tariffMode = String((const char*) (doc["tariff_mode"] | "normal"));
      tariffRate = doc["tariff_inr_per_kwh"] | 6.0;
      digitalWrite(LED_PIN, sessionActive ? HIGH : LOW);
      showLCD();
    }
  }
  http.end();
}

void sendTelemetry() {
  if (WiFi.status() != WL_CONNECTED) return;
  HTTPClient http;
  String url = String(API_BASE) + "/api/device/telemetry";
  http.begin(url);
  http.addHeader("Content-Type", "application/json");
  http.setTimeout(2500);
  String body = "{\"solar_voltage_v\":" + String(solarVoltage, 2) + "}";
  http.POST(body);
  http.end();
}

void setup() {
  Serial.begin(115200);
  pinMode(LED_PIN, OUTPUT);
  digitalWrite(LED_PIN, LOW);
  analogReadResolution(12);
  analogSetPinAttenuation(SOLAR_ADC_PIN, ADC_11db);

  Wire.begin(LCD_SDA_PIN, LCD_SCL_PIN);
  lcd.init();
  lcd.backlight();
  lcd.setCursor(0, 0);
  lcd.print("Smart EV Demo");
  lcd.setCursor(0, 1);
  lcd.print("Connecting WiFi");

  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  unsigned long start = millis();
  while (WiFi.status() != WL_CONNECTED && millis() - start < 15000) {
    delay(300);
    Serial.print(".");
  }

  lcd.clear();
  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\nWiFi connected. IP: " + WiFi.localIP().toString());
    lcd.print("WiFi connected");
    lcd.setCursor(0, 1);
    lcd.print(WiFi.localIP());
  } else {
    Serial.println("\nWiFi not connected. Check credentials.");
    lcd.print("WiFi not connected");
  }
  delay(1200);
  showLCD();
}

void loop() {
  solarVoltage = readSolarVoltage();

  if (millis() - lastPoll >= 2000) {
    lastPoll = millis();
    pollBackend();
  }

  if (millis() - lastTelemetry >= 5000) {
    lastTelemetry = millis();
    sendTelemetry();
  }

  // Keep indicator synchronized with last known session state.
  digitalWrite(LED_PIN, sessionActive ? HIGH : LOW);
  delay(20);
}
