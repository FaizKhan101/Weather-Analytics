import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Star, Wind, Droplets, Gauge } from 'lucide-react';
import { WeatherData } from '@/store/weatherSlice';
import { useDispatch, useSelector } from 'react-redux';
import { addFavorite, removeFavorite } from '@/store/weatherSlice';
import { RootState } from '@/store/store';
import { useNavigate } from 'react-router-dom';

interface WeatherCardProps {
  weather: WeatherData;
}

const WeatherCard = ({ weather }: WeatherCardProps) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const favorites = useSelector((state: RootState) => state.weather.favorites);
  const unit = useSelector((state: RootState) => state.weather.unit);
  
  const isFavorite = favorites.includes(weather.city);
  
  const toggleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isFavorite) {
      dispatch(removeFavorite(weather.city));
    } else {
      dispatch(addFavorite(weather.city));
    }
  };

  const convertTemp = (temp: number) => {
    if (unit === 'fahrenheit') {
      return Math.round((temp * 9/5) + 32);
    }
    return temp;
  };

  const handleClick = () => {
    navigate(`/city/${weather.city}`);
  };

  return (
    <Card 
      className="relative overflow-hidden cursor-pointer transition-all hover:shadow-lg hover:-translate-y-1 bg-gradient-to-br from-card to-card/80 backdrop-blur-sm border-border/50"
      onClick={handleClick}
    >
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="text-2xl font-bold text-foreground">{weather.city}</h3>
            <p className="text-sm text-muted-foreground">{weather.country}</p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleFavorite}
            className="hover:bg-accent/20"
          >
            <Star className={isFavorite ? 'fill-accent text-accent' : 'text-muted-foreground'} />
          </Button>
        </div>

        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <img 
              src={`https://openweathermap.org/img/wn/${weather.icon}@2x.png`}
              alt={weather.condition}
              className="w-20 h-20"
            />
            <div>
              <div className="text-5xl font-bold text-foreground">
                {convertTemp(weather.temp)}°{unit === 'celsius' ? 'C' : 'F'}
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                Feels like {convertTemp(weather.feelsLike)}°
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div className="flex items-center gap-2">
            <Wind className="w-4 h-4 text-primary" />
            <div>
              <p className="text-xs text-muted-foreground">Wind</p>
              <p className="text-sm font-semibold">{weather.windSpeed} km/h</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Droplets className="w-4 h-4 text-primary" />
            <div>
              <p className="text-xs text-muted-foreground">Humidity</p>
              <p className="text-sm font-semibold">{weather.humidity}%</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Gauge className="w-4 h-4 text-primary" />
            <div>
              <p className="text-xs text-muted-foreground">Pressure</p>
              <p className="text-sm font-semibold">{weather.pressure} hPa</p>
            </div>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-border/50">
          <p className="text-2xl font-semibold text-center text-foreground">
            {weather.condition}
          </p>
        </div>
      </div>
    </Card>
  );
};

export default WeatherCard;
