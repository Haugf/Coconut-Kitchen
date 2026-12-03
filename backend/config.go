package main

import (
	"encoding/json"
	"fmt"
	"os"
)

type Config struct {
	Addr      string `json:"addr"`
	StaticDir string `json:"staticDir"`
	// Optional. When set, POST /api/events requires
	// "Authorization: Bearer <token>".
	EventsToken string `json:"eventsToken"`
	// Which page the mirror shows: "kitchen" (Coconut Kitchen),
	// "terrain" (the first design), "haunted" (the Halloween party
	// page, which never shows the calendar), "park" (Central Park in
	// the fall) or "bedroom" (an always-on clock with a Manhattan advent
	// calendar). Set it with `mirror style`, or from the phone page.
	Style string `json:"style"`
	// The PIN for the phone settings page. Until one is set the page stays
	// locked. Set it on the Pi with `mirror pin`; never commit it.
	SettingsPin string         `json:"settingsPin"`
	Weather     WeatherConfig  `json:"weather"`
	Calendar    CalendarConfig `json:"calendar"`
	// Optional; without it the mirror shows the default Ridgewood trains.
	Transit *TransitConfig `json:"transit"`
	// Optional; the minimap centres on Forest Av until home is set.
	Map MapConfig `json:"map"`
	// Optional; the screen sleeps 1:00 to 6:30 unless set, except on the
	// bedroom page, which stays on (dimmed) all night unless set.
	Sleep *SleepConfig `json:"sleep"`
	// Optional; the kitchen page draws The Battery's tide unless set.
	// An empty station turns the tide off.
	Tides *TidesConfig `json:"tides"`
	// Optional; the mirror looks for a Google speaker on the home network
	// and shows what it's playing. Name it to pick one.
	Cast *CastConfig `json:"cast"`
	// The widgets under Today, in order, with their settings and secrets.
	// Leave it out for the defaults (train times, then the minimap).
	Widgets []WidgetConfig `json:"widgets"`
}

type WeatherConfig struct {
	Latitude  float64 `json:"latitude"`
	Longitude float64 `json:"longitude"`
	Units     string  `json:"units"` // "fahrenheit" or "celsius"
}

type CalendarConfig struct {
	// One entry per person whose day shows on the mirror. Each URL is a
	// Google Calendar "Secret address in iCal format" or an Apple
	// Calendar public link (webcal:// is fine).
	People []Person `json:"people"`
	// Older single-person form, still accepted.
	ICSURLs   stringList `json:"icsUrls"`
	DaysAhead int        `json:"daysAhead"`
	MaxEvents int        `json:"maxEvents"`
}

type Person struct {
	Name    string     `json:"name"`
	ICSURLs stringList `json:"icsUrls"`
}

// stringList accepts either ["a", "b"] or a single "a", since a lone
// address without brackets is an easy mistake to make by hand.
type stringList []string

func (l *stringList) UnmarshalJSON(b []byte) error {
	var one string
	if err := json.Unmarshal(b, &one); err == nil {
		*l = stringList{one}
		return nil
	}
	var many []string
	if err := json.Unmarshal(b, &many); err != nil {
		return fmt.Errorf("expected an address or a list of addresses: %w", err)
	}
	*l = many
	return nil
}

func loadConfig(path string) (*Config, error) {
	cfg := &Config{
		Addr:      ":8080",
		Style:     "kitchen",
		StaticDir: "../frontend/dist",
		Weather:   WeatherConfig{Latitude: 40.7128, Longitude: -74.0060, Units: "fahrenheit"},
		Calendar:  CalendarConfig{DaysAhead: 7, MaxEvents: 30},
	}
	b, err := os.ReadFile(path)
	if err != nil {
		return nil, fmt.Errorf("read %s: %w (copy config.example.json to get started)", path, err)
	}
	if err := json.Unmarshal(b, cfg); err != nil {
		return nil, fmt.Errorf("parse %s: %w", path, err)
	}
	return cfg, nil
}
