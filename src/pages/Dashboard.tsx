import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/store/store';
import { setWeatherData, setLoading, toggleUnit } from '@/store/weatherSlice';
import { fetchWeatherByCity } from '@/services/weatherApi';
import WeatherCard from '@/components/WeatherCard';
import SearchBar from '@/components/SearchBar';
import { Button } from '@/components/ui/button';
import { Thermometer, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

const Dashboard = () => {
  const dispatch = useDispatch();
  const { cities, favorites, unit, loading } = useSelector((state: RootState) => state.weather);

  const loadWeatherData = async (cityName: string) => {
    try {
      const data = await fetchWeatherByCity(cityName);
      dispatch(setWeatherData(data));
    } catch (error) {
      toast.error(`Failed to fetch weather for ${cityName}`);
    }
  };

  useEffect(() => {
    dispatch(setLoading(true));
    Promise.all(favorites.map(city => loadWeatherData(city)))
      .finally(() => dispatch(setLoading(false)));

    // Set up auto-refresh every 60 seconds
    const interval = setInterval(() => {
      favorites.forEach(city => loadWeatherData(city));
    }, 60000);

    return () => clearInterval(interval);
  }, [favorites]);

  const handleCitySearch = async (city: string) => {
    dispatch(setLoading(true));
    await loadWeatherData(city);
    dispatch(setLoading(false));
  };

  const handleUnitToggle = () => {
    dispatch(toggleUnit());
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-secondary/20">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <header className="mb-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="text-4xl font-bold text-foreground mb-2 bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent">
                Weather Analytics Dashboard
              </h1>
              <p className="text-muted-foreground">
                Real-time weather data and forecasts for your favorite cities
              </p>
            </div>
            <Button
              onClick={handleUnitToggle}
              variant="outline"
              className="border-border/50 hover:bg-accent/10"
            >
              <Thermometer className="w-4 h-4 mr-2" />
              °{unit === 'celsius' ? 'C' : 'F'}
            </Button>
          </div>

          <SearchBar onCitySelect={handleCitySearch} />
        </header>

        {/* Weather Cards Grid */}
        {loading && cities.length === 0 ? (
          <div className="flex items-center justify-center h-64">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {cities.map((weather) => (
              <WeatherCard key={weather.city} weather={weather} />
            ))}
          </div>
        )}

        {cities.length === 0 && !loading && (
          <div className="text-center py-16">
            <p className="text-muted-foreground text-lg">
              Search for a city to get started
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
