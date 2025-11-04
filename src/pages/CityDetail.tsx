import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '@/store/store';
import { fetchForecast } from '@/services/weatherApi';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ArrowLeft, Wind, Droplets, Gauge, Loader2 } from 'lucide-react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { ForecastDay, HourlyForecast } from '@/store/weatherSlice';

const CityDetail = () => {
  const { city } = useParams<{ city: string }>();
  const navigate = useNavigate();
  const weather = useSelector((state: RootState) =>
    state.weather.cities.find((c) => c.city === city)
  );
  const unit = useSelector((state: RootState) => state.weather.unit);
  
  const [forecast, setForecast] = useState<ForecastDay[]>([]);
  const [hourly, setHourly] = useState<HourlyForecast[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (city) {
      fetchForecast(city)
        .then(({ forecast, hourly }) => {
          setForecast(forecast);
          setHourly(hourly);
        })
        .finally(() => setLoading(false));
    }
  }, [city]);

  const convertTemp = (temp: number) => {
    if (unit === 'fahrenheit') {
      return Math.round((temp * 9/5) + 32);
    }
    return temp;
  };

  if (!weather) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-secondary/20">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">City not found</p>
          <Button onClick={() => navigate('/')}>Go Back</Button>
        </div>
      </div>
    );
  }

  const hourlyChartData = hourly.map(h => ({
    time: h.time,
    temperature: convertTemp(h.temp),
  }));

  const forecastChartData = forecast.map(f => ({
    date: f.date.split('/').slice(0, 2).join('/'),
    high: convertTemp(f.tempMax),
    low: convertTemp(f.tempMin),
    precipitation: f.precipitation,
  }));

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-secondary/20">
      <div className="container mx-auto px-4 py-8">
        <Button
          variant="ghost"
          onClick={() => navigate('/')}
          className="mb-6 hover:bg-accent/10"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Dashboard
        </Button>

        {/* Current Weather Header */}
        <Card className="mb-8 bg-gradient-to-br from-card to-card/80 backdrop-blur-sm border-border/50">
          <div className="p-8">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-6">
                <img
                  src={`https://openweathermap.org/img/wn/${weather.icon}@4x.png`}
                  alt={weather.condition}
                  className="w-32 h-32"
                />
                <div>
                  <h1 className="text-4xl font-bold text-foreground mb-2">
                    {weather.city}, {weather.country}
                  </h1>
                  <p className="text-6xl font-bold text-foreground mb-2">
                    {convertTemp(weather.temp)}°{unit === 'celsius' ? 'C' : 'F'}
                  </p>
                  <p className="text-xl text-muted-foreground">
                    Feels like {convertTemp(weather.feelsLike)}°
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-6">
                <div className="text-center">
                  <Wind className="w-8 h-8 text-primary mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">Wind Speed</p>
                  <p className="text-2xl font-bold">{weather.windSpeed}</p>
                  <p className="text-xs text-muted-foreground">km/h</p>
                </div>
                <div className="text-center">
                  <Droplets className="w-8 h-8 text-primary mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">Humidity</p>
                  <p className="text-2xl font-bold">{weather.humidity}</p>
                  <p className="text-xs text-muted-foreground">%</p>
                </div>
                <div className="text-center">
                  <Gauge className="w-8 h-8 text-primary mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">Pressure</p>
                  <p className="text-2xl font-bold">{weather.pressure}</p>
                  <p className="text-xs text-muted-foreground">hPa</p>
                </div>
              </div>
            </div>
          </div>
        </Card>

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : (
          <>
            {/* Hourly Forecast Chart */}
            <Card className="mb-8 bg-card/80 backdrop-blur-sm border-border/50">
              <div className="p-6">
                <h2 className="text-2xl font-bold text-foreground mb-6">
                  Hourly Temperature Trend
                </h2>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={hourlyChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis 
                      dataKey="time" 
                      stroke="hsl(var(--muted-foreground))"
                      tick={{ fill: 'hsl(var(--muted-foreground))' }}
                    />
                    <YAxis 
                      stroke="hsl(var(--muted-foreground))"
                      tick={{ fill: 'hsl(var(--muted-foreground))' }}
                      label={{ 
                        value: `Temperature (°${unit === 'celsius' ? 'C' : 'F'})`, 
                        angle: -90, 
                        position: 'insideLeft',
                        style: { fill: 'hsl(var(--muted-foreground))' }
                      }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="temperature"
                      stroke="hsl(var(--primary))"
                      strokeWidth={3}
                      dot={{ fill: 'hsl(var(--primary))', r: 4 }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </Card>

            {/* 7-Day Forecast */}
            <Card className="mb-8 bg-card/80 backdrop-blur-sm border-border/50">
              <div className="p-6">
                <h2 className="text-2xl font-bold text-foreground mb-6">
                  7-Day Forecast
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
                  {forecast.map((day, index) => (
                    <div
                      key={index}
                      className="text-center p-4 rounded-lg bg-secondary/20 hover:bg-secondary/30 transition-colors"
                    >
                      <p className="text-sm font-semibold text-foreground mb-2">
                        {day.date.split('/').slice(0, 2).join('/')}
                      </p>
                      <img
                        src={`https://openweathermap.org/img/wn/${day.icon}@2x.png`}
                        alt={day.condition}
                        className="w-16 h-16 mx-auto"
                      />
                      <p className="text-xs text-muted-foreground mb-2">{day.condition}</p>
                      <div className="space-y-1">
                        <p className="text-lg font-bold text-foreground">
                          {convertTemp(day.tempMax)}°
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {convertTemp(day.tempMin)}°
                        </p>
                      </div>
                      <p className="text-xs text-primary mt-2">
                        {day.precipitation}% rain
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </Card>

            {/* Temperature Range Chart */}
            <Card className="bg-card/80 backdrop-blur-sm border-border/50">
              <div className="p-6">
                <h2 className="text-2xl font-bold text-foreground mb-6">
                  Temperature Range & Precipitation
                </h2>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={forecastChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis 
                      dataKey="date" 
                      stroke="hsl(var(--muted-foreground))"
                      tick={{ fill: 'hsl(var(--muted-foreground))' }}
                    />
                    <YAxis 
                      yAxisId="temp"
                      stroke="hsl(var(--muted-foreground))"
                      tick={{ fill: 'hsl(var(--muted-foreground))' }}
                      label={{ 
                        value: `Temperature (°${unit === 'celsius' ? 'C' : 'F'})`, 
                        angle: -90, 
                        position: 'insideLeft',
                        style: { fill: 'hsl(var(--muted-foreground))' }
                      }}
                    />
                    <YAxis 
                      yAxisId="precip"
                      orientation="right"
                      stroke="hsl(var(--muted-foreground))"
                      tick={{ fill: 'hsl(var(--muted-foreground))' }}
                      label={{ 
                        value: 'Precipitation (%)', 
                        angle: 90, 
                        position: 'insideRight',
                        style: { fill: 'hsl(var(--muted-foreground))' }
                      }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                      }}
                    />
                    <Legend />
                    <Bar 
                      yAxisId="temp"
                      dataKey="high" 
                      fill="hsl(var(--accent))" 
                      name="High Temp"
                      radius={[8, 8, 0, 0]}
                    />
                    <Bar 
                      yAxisId="temp"
                      dataKey="low" 
                      fill="hsl(var(--primary))" 
                      name="Low Temp"
                      radius={[8, 8, 0, 0]}
                    />
                    <Bar 
                      yAxisId="precip"
                      dataKey="precipitation" 
                      fill="hsl(var(--primary) / 0.5)" 
                      name="Precipitation %"
                      radius={[8, 8, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </>
        )}
      </div>
    </div>
  );
};

export default CityDetail;
