import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface WeatherData {
  city: string;
  country: string;
  temp: number;
  feelsLike: number;
  condition: string;
  icon: string;
  humidity: number;
  windSpeed: number;
  pressure: number;
  timestamp: number;
  forecast?: ForecastDay[];
  hourly?: HourlyForecast[];
}

export interface ForecastDay {
  date: string;
  tempMax: number;
  tempMin: number;
  condition: string;
  icon: string;
  precipitation: number;
}

export interface HourlyForecast {
  time: string;
  temp: number;
  condition: string;
  icon: string;
}

interface WeatherState {
  cities: WeatherData[];
  favorites: string[];
  unit: 'celsius' | 'fahrenheit';
  loading: boolean;
  error: string | null;
}

const loadFavorites = (): string[] => {
  try {
    const saved = localStorage.getItem('weatherFavorites');
    return saved ? JSON.parse(saved) : ['London', 'New York', 'Tokyo'];
  } catch {
    return ['London', 'New York', 'Tokyo'];
  }
};

const initialState: WeatherState = {
  cities: [],
  favorites: loadFavorites(),
  unit: 'celsius',
  loading: false,
  error: null,
};

const weatherSlice = createSlice({
  name: 'weather',
  initialState,
  reducers: {
    setWeatherData: (state, action: PayloadAction<WeatherData>) => {
      const index = state.cities.findIndex(c => c.city === action.payload.city);
      if (index >= 0) {
        state.cities[index] = action.payload;
      } else {
        state.cities.push(action.payload);
      }
    },
    addFavorite: (state, action: PayloadAction<string>) => {
      if (!state.favorites.includes(action.payload)) {
        state.favorites.push(action.payload);
        localStorage.setItem('weatherFavorites', JSON.stringify(state.favorites));
      }
    },
    removeFavorite: (state, action: PayloadAction<string>) => {
      state.favorites = state.favorites.filter(f => f !== action.payload);
      localStorage.setItem('weatherFavorites', JSON.stringify(state.favorites));
    },
    toggleUnit: (state) => {
      state.unit = state.unit === 'celsius' ? 'fahrenheit' : 'celsius';
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
  },
});

export const {
  setWeatherData,
  addFavorite,
  removeFavorite,
  toggleUnit,
  setLoading,
  setError,
} = weatherSlice.actions;

export default weatherSlice.reducer;
