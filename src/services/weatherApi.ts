import { WeatherData, ForecastDay, HourlyForecast } from '@/store/weatherSlice';

const API_KEY = '895284fb2d2c50a520ea537456963d9c'; // Public demo key
const BASE_URL = 'https://api.openweathermap.org/data/2.5';

const cache = new Map<string, { data: any; timestamp: number }>();
const CACHE_DURATION = 60000; // 60 seconds

const getCachedData = (key: string) => {
  const cached = cache.get(key);
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.data;
  }
  return null;
};

const setCachedData = (key: string, data: any) => {
  cache.set(key, { data, timestamp: Date.now() });
};

export const fetchWeatherByCity = async (city: string): Promise<WeatherData> => {
  const cacheKey = `weather_${city}`;
  const cached = getCachedData(cacheKey);
  if (cached) return cached;

  const response = await fetch(
    `${BASE_URL}/weather?q=${city}&appid=${API_KEY}&units=metric`
  );
  
  if (!response.ok) {
    throw new Error('City not found');
  }

  const data = await response.json();
  
  const weatherData: WeatherData = {
    city: data.name,
    country: data.sys.country,
    temp: Math.round(data.main.temp),
    feelsLike: Math.round(data.main.feels_like),
    condition: data.weather[0].main,
    icon: data.weather[0].icon,
    humidity: data.main.humidity,
    windSpeed: Math.round(data.wind.speed * 3.6), // m/s to km/h
    pressure: data.main.pressure,
    timestamp: Date.now(),
  };

  setCachedData(cacheKey, weatherData);
  return weatherData;
};

export const fetchForecast = async (city: string): Promise<{ forecast: ForecastDay[]; hourly: HourlyForecast[] }> => {
  const cacheKey = `forecast_${city}`;
  const cached = getCachedData(cacheKey);
  if (cached) return cached;

  const response = await fetch(
    `${BASE_URL}/forecast?q=${city}&appid=${API_KEY}&units=metric`
  );
  
  if (!response.ok) {
    throw new Error('Forecast not available');
  }

  const data = await response.json();
  
  // Process daily forecast (next 5 days)
  const dailyMap = new Map<string, any[]>();
  data.list.forEach((item: any) => {
    const date = new Date(item.dt * 1000).toLocaleDateString();
    if (!dailyMap.has(date)) {
      dailyMap.set(date, []);
    }
    dailyMap.get(date)!.push(item);
  });

  const forecast: ForecastDay[] = Array.from(dailyMap.entries())
    .slice(0, 7)
    .map(([date, items]) => {
      const temps = items.map(i => i.main.temp);
      const conditions = items.map(i => i.weather[0].main);
      const precipitation = items.reduce((sum, i) => sum + (i.pop || 0), 0) / items.length;
      
      return {
        date,
        tempMax: Math.round(Math.max(...temps)),
        tempMin: Math.round(Math.min(...temps)),
        condition: conditions[0],
        icon: items[0].weather[0].icon,
        precipitation: Math.round(precipitation * 100),
      };
    });

  // Process hourly forecast (next 24 hours)
  const hourly: HourlyForecast[] = data.list.slice(0, 8).map((item: any) => ({
    time: new Date(item.dt * 1000).toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit' 
    }),
    temp: Math.round(item.main.temp),
    condition: item.weather[0].main,
    icon: item.weather[0].icon,
  }));

  const result = { forecast, hourly };
  setCachedData(cacheKey, result);
  return result;
};

export const searchCities = async (query: string): Promise<string[]> => {
  if (query.length < 2) return [];
  
  const response = await fetch(
    `https://api.openweathermap.org/geo/1.0/direct?q=${query}&limit=5&appid=${API_KEY}`
  );
  
  if (!response.ok) return [];
  
  const data = await response.json();
  return data.map((city: any) => `${city.name}, ${city.country}`);
};
