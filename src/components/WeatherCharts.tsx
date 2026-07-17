import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Thermometer, CloudRain, Wind, Calendar, HelpCircle } from 'lucide-react';
import { WeatherForecastResponse } from '../types';

interface WeatherChartsProps {
  data: WeatherForecastResponse;
  unit: 'C' | 'F';
}

type ChartType = 'temp' | 'rain' | 'wind';

export default function WeatherCharts({ data, unit }: WeatherChartsProps) {
  const [activeTab, setActiveTab] = useState<ChartType>('temp');
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(600);

  // Resize listener to make SVG responsive
  useEffect(() => {
    if (!containerRef.current) return;
    const resizeObserver = new ResizeObserver((entries) => {
      for (let entry of entries) {
        setContainerWidth(entry.contentRect.width || 600);
      }
    });
    resizeObserver.observe(containerRef.current);
    return () => resizeObserver.disconnect();
  }, []);

  const hourly = data.hourly;
  const currentTimeStr = data.current.time;

  // Extract 24 hourly data points starting around the current weather hour
  const chartData = useMemo(() => {
    // Find index in hourly matching the current.time (roughly)
    let startIndex = hourly.time.findIndex(t => t.startsWith(currentTimeStr.substring(0, 13)));
    if (startIndex === -1) startIndex = 0;
    
    // Take 24 points
    const points = [];
    for (let i = 0; i < 24; i++) {
      const idx = startIndex + i;
      if (idx >= hourly.time.length) break;

      const rawTemp = hourly.temperature_2m[idx];
      const displayTemp = unit === 'F' ? (rawTemp * 9) / 5 + 32 : rawTemp;

      const rawTime = hourly.time[idx];
      const hourNum = new Date(rawTime).getHours();
      const ampm = hourNum >= 12 ? 'PM' : 'AM';
      const displayHour = `${hourNum % 12 || 12} ${ampm}`;

      points.push({
        index: i,
        timeRaw: rawTime,
        label: displayHour,
        temp: displayTemp,
        rain: hourly.precipitation_probability[idx] ?? 0,
        wind: hourly.wind_speed_10m[idx] ?? 0,
      });
    }
    return points;
  }, [hourly, currentTimeStr, unit]);

  // Chart configuration based on active tab
  const chartConfig = useMemo(() => {
    switch (activeTab) {
      case 'temp':
        const temps = chartData.map(d => d.temp);
        const minTemp = Math.min(...temps);
        const maxTemp = Math.max(...temps);
        const padTemp = (maxTemp - minTemp || 2) * 0.15;
        return {
          title: '24-Hour Temperature Trend',
          unitLabel: `°${unit}`,
          color: '#f59e0b', // Amber 500
          gradientId: 'tempGlow',
          gradientColor: 'from-amber-500/20 to-transparent',
          min: minTemp - padTemp,
          max: maxTemp + padTemp,
          accessor: (d: typeof chartData[0]) => d.temp,
          format: (v: number) => `${v.toFixed(1)}°${unit}`
        };
      case 'rain':
        return {
          title: 'Precipitation Probability Forecast',
          unitLabel: '%',
          color: '#3b82f6', // Blue 500
          gradientId: 'rainGlow',
          gradientColor: 'from-blue-500/20 to-transparent',
          min: 0,
          max: 100,
          accessor: (d: typeof chartData[0]) => d.rain,
          format: (v: number) => `${v.toFixed(0)}%`
        };
      case 'wind':
        const winds = chartData.map(d => d.wind);
        const maxWind = Math.max(...winds, 10);
        return {
          title: 'Wind Velocity Projection',
          unitLabel: 'km/h',
          color: '#14b8a6', // Teal 500
          gradientId: 'windGlow',
          gradientColor: 'from-teal-500/20 to-transparent',
          min: 0,
          max: maxWind * 1.1,
          accessor: (d: typeof chartData[0]) => d.wind,
          format: (v: number) => `${v.toFixed(1)} km/h`
        };
    }
  }, [activeTab, chartData, unit]);

  // SVG Calculations
  const padding = { top: 40, right: 30, bottom: 40, left: 50 };
  const height = 240;
  const svgWidth = Math.max(containerWidth, 320);

  const plotWidth = svgWidth - padding.left - padding.right;
  const plotHeight = height - padding.top - padding.bottom;

  // Map data coordinates to SVG space
  const points = useMemo(() => {
    return chartData.map((d, i) => {
      const val = chartConfig.accessor(d);
      const x = padding.left + (i / (chartData.length - 1)) * plotWidth;
      
      const span = chartConfig.max - chartConfig.min || 1;
      const y = padding.top + plotHeight - ((val - chartConfig.min) / span) * plotHeight;
      
      return { x, y, value: val, data: d };
    });
  }, [chartData, chartConfig, plotWidth, plotHeight, padding]);

  // Construct SVG Path for Line or Area
  const pathD = useMemo(() => {
    if (points.length === 0) return '';
    // Bezier curve approximation
    return points.reduce((path, pt, i) => {
      if (i === 0) return `M ${pt.x} ${pt.y}`;
      // Previous point
      const prev = points[i - 1];
      // Control points
      const cpX1 = prev.x + (pt.x - prev.x) / 2;
      const cpY1 = prev.y;
      const cpX2 = prev.x + (pt.x - prev.x) / 2;
      const cpY2 = pt.y;
      return `${path} C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${pt.x} ${pt.y}`;
    }, '');
  }, [points]);

  // Area Path (shades bottom)
  const areaD = useMemo(() => {
    if (points.length === 0) return '';
    const startX = points[0].x;
    const endX = points[points.length - 1].x;
    const baselineY = padding.top + plotHeight;
    return `${pathD} L ${endX} ${baselineY} L ${startX} ${baselineY} Z`;
  }, [points, pathD, padding, plotHeight]);

  // Calculate coordinates for horizontal gridlines (y-axis labels)
  const yAxisTicks = useMemo(() => {
    const tickCount = 4;
    const ticks = [];
    const span = chartConfig.max - chartConfig.min || 1;
    for (let i = 0; i <= tickCount; i++) {
      const fraction = i / tickCount;
      const val = chartConfig.min + fraction * span;
      const y = padding.top + plotHeight - fraction * plotHeight;
      ticks.push({ val, y });
    }
    return ticks;
  }, [chartConfig, padding, plotHeight]);

  // Handle Mouse Hover tracking on the graph to find closest index
  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    
    // Convert click-x back to index
    const relativeX = x - padding.left;
    const index = Math.round((relativeX / plotWidth) * (chartData.length - 1));
    
    if (index >= 0 && index < chartData.length) {
      setHoverIndex(index);
    } else {
      setHoverIndex(null);
    }
  };

  const activePoint = hoverIndex !== null ? points[hoverIndex] : null;

  return (
    <div id="weather-charts-card" className="bg-slate-800/20 border border-slate-700/40 rounded-3xl p-6 shadow-lg flex flex-col justify-between">
      {/* Header and Selectors */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <span className="w-1.5 h-4 bg-teal-500 rounded-full" />
            Weather Evolution Charts
          </h3>
          <p className="text-xs text-slate-400 mt-1">24-hour simulation starting from current conditions</p>
        </div>

        {/* Custom Tab Toggles */}
        <div className="flex bg-slate-800/80 p-1 rounded-xl border border-slate-700/50 self-start" id="chart-tabs">
          <button
            id="tab-temp"
            onClick={() => { setActiveTab('temp'); setHoverIndex(null); }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'temp' 
                ? 'bg-amber-500 text-slate-900 shadow' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Thermometer className="w-3.5 h-3.5" />
            Temp
          </button>
          <button
            id="tab-rain"
            onClick={() => { setActiveTab('rain'); setHoverIndex(null); }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'rain' 
                ? 'bg-blue-500 text-slate-100 shadow' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <CloudRain className="w-3.5 h-3.5" />
            Rain
          </button>
          <button
            id="tab-wind"
            onClick={() => { setActiveTab('wind'); setHoverIndex(null); }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'wind' 
                ? 'bg-teal-500 text-slate-900 shadow' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Wind className="w-3.5 h-3.5" />
            Wind
          </button>
        </div>
      </div>

      {/* SVG Canvas Area */}
      <div className="w-full bg-slate-900/20 rounded-2xl border border-slate-800/80 p-3 relative" ref={containerRef} id="chart-svg-container">
        {/* Dynamic Hover Tooltip inside the canvas card */}
        {activePoint && (
          <div 
            id="chart-interactive-tooltip"
            className="absolute z-10 bg-slate-900/95 border border-slate-700 p-2.5 rounded-xl shadow-2xl pointer-events-none text-[11px] font-sans text-slate-200"
            style={{ 
              left: `${Math.min(activePoint.x + 15, svgWidth - 140)}px`, 
              top: `${Math.min(activePoint.y - 15, height - 80)}px` 
            }}
          >
            <p className="font-bold text-slate-400 font-mono">{activePoint.data.label}</p>
            <p className="text-sm font-black mt-1" style={{ color: chartConfig.color }}>
              {chartConfig.format(activePoint.value)}
            </p>
            {activeTab !== 'rain' && (
              <p className="text-[10px] text-slate-500 font-mono mt-0.5">Rain Prob: {activePoint.data.rain}%</p>
            )}
          </div>
        )}

        {/* SVG Drawing */}
        <svg 
          width="100%" 
          height={height}
          viewBox={`0 0 ${svgWidth} ${height}`}
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHoverIndex(null)}
          className="overflow-visible cursor-crosshair"
        >
          {/* Definitions for gradients */}
          <defs>
            <linearGradient id="chartGlowGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={chartConfig.color} stopOpacity={0.25} />
              <stop offset="100%" stopColor={chartConfig.color} stopOpacity={0.0} />
            </linearGradient>
          </defs>

          {/* Grid Lines */}
          {yAxisTicks.map((tick, i) => (
            <g key={i} className="opacity-40">
              <line 
                x1={padding.left} 
                y1={tick.y} 
                x2={svgWidth - padding.right} 
                y2={tick.y} 
                stroke="#334155" 
                strokeDasharray="4 4" 
                strokeWidth={1}
              />
              <text 
                x={padding.left - 10} 
                y={tick.y + 4} 
                fill="#94a3b8" 
                fontSize={10} 
                fontFamily="monospace"
                textAnchor="end"
              >
                {activeTab === 'rain' ? `${tick.val.toFixed(0)}%` : tick.val.toFixed(0)}
              </text>
            </g>
          ))}

          {/* Chart visual elements */}
          {activeTab === 'rain' ? (
            /* Bar Chart for Rain */
            <g>
              {points.map((pt, i) => {
                const barW = Math.max(2, plotWidth / chartData.length - 6);
                const barH = padding.top + plotHeight - pt.y;
                const isHovered = hoverIndex === i;
                return (
                  <rect
                    key={i}
                    x={pt.x - barW / 2}
                    y={pt.y}
                    width={barW}
                    height={Math.max(2, barH)}
                    fill={isHovered ? '#60a5fa' : '#3b82f6'}
                    opacity={isHovered ? 1.0 : 0.6}
                    rx={2}
                    className="transition-all duration-150"
                  />
                );
              })}
            </g>
          ) : (
            /* Smooth Line + Area Chart for Temp & Wind */
            <g>
              {/* Shaded Area */}
              <path 
                d={areaD} 
                fill="url(#chartGlowGrad)" 
              />
              
              {/* Bold Path */}
              <path 
                d={pathD} 
                fill="none" 
                stroke={chartConfig.color} 
                strokeWidth={3} 
                strokeLinecap="round"
              />
            </g>
          )}

          {/* Interactive vertical hover indicator line */}
          {activePoint && (
            <line 
              x1={activePoint.x} 
              y1={padding.top} 
              x2={activePoint.x} 
              y2={padding.top + plotHeight} 
              stroke={chartConfig.color} 
              strokeWidth={1.5}
              strokeDasharray="3 3"
              opacity={0.8}
            />
          )}

          {/* Glowing Circles on key data points (reduced subset for readability or hover only) */}
          {points.map((pt, i) => {
            const isHovered = hoverIndex === i;
            const isSubset = i % 3 === 0; // Show circles every 3 hours by default
            if (!isHovered && !isSubset) return null;

            return (
              <g key={i}>
                <circle 
                  cx={pt.x} 
                  cy={pt.y} 
                  r={isHovered ? 6 : 4} 
                  fill="#1e293b" 
                  stroke={chartConfig.color} 
                  strokeWidth={isHovered ? 3 : 2} 
                />
                {isHovered && (
                  <circle 
                    cx={pt.x} 
                    cy={pt.y} 
                    r={12} 
                    fill={chartConfig.color} 
                    fillOpacity={0.15} 
                  />
                )}
              </g>
            );
          })}

          {/* X Axis Labels (Time) */}
          {chartData.map((d, i) => {
            // Label every 4 hours to keep clean layout
            if (i % 4 !== 0) return null;
            const x = padding.left + (i / (chartData.length - 1)) * plotWidth;
            return (
              <g key={i}>
                <line 
                  x1={x} 
                  y1={padding.top + plotHeight} 
                  x2={x} 
                  y2={padding.top + plotHeight + 6} 
                  stroke="#475569" 
                  strokeWidth={1}
                />
                <text 
                  x={x} 
                  y={padding.top + plotHeight + 20} 
                  fill="#94a3b8" 
                  fontSize={10} 
                  fontFamily="sans-serif"
                  textAnchor="middle"
                >
                  {d.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Helpful Legend Card Footer */}
      <div className="mt-4 p-3 bg-slate-800/20 rounded-2xl border border-slate-700/30 flex items-center gap-2.5 text-xs text-slate-400">
        <HelpCircle className="w-4 h-4 text-slate-500 shrink-0" />
        <span className="leading-tight">
          <strong>Interactive Radar</strong>: Hover, drag or slide across the canvas above to inspect minute-by-minute forecasting coordinates.
        </span>
      </div>
    </div>
  );
}
