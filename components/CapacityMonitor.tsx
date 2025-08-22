import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { BarChart3, Users, Clock, Calendar, Activity, Wifi, RefreshCw } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface CapacityMonitorProps {
  isVisible: boolean;
  onClose: () => void;
}

interface CapacityData {
  date: string;
  time: string;
  tableOccupancy: Record<string, { occupied: number; total: number }>;
  totalCapacity: number;
  occupiedSeats: number;
  availableSeats: number;
  occupancyPercentage: number;
  conflictingReservations: number;
  tableTypes: Record<string, { count: number; capacity: number }>;
}

export function CapacityMonitor({ isVisible, onClose }: CapacityMonitorProps) {
  const [capacityData, setCapacityData] = useState<CapacityData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRealTime, setIsRealTime] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedTime, setSelectedTime] = useState(new Date().toTimeString().slice(0, 5));

  const fetchCapacityData = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-7cb8096c/restaurant/capacity?date=${selectedDate}&time=${selectedTime}`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`
          }
        }
      );

      if (response.ok) {
        const data = await response.json();
        setCapacityData(data);
        setLastUpdated(new Date());
      }
    } catch (error) {
      console.error('Failed to fetch capacity data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isVisible) {
      fetchCapacityData();
    }
  }, [isVisible, selectedDate, selectedTime]);

  useEffect(() => {
    if (!isVisible || !isRealTime) return;

    const interval = setInterval(fetchCapacityData, 5000); // Update every 5 seconds
    return () => clearInterval(interval);
  }, [isVisible, isRealTime, selectedDate, selectedTime]);

  const getOccupancyColor = (percentage: number) => {
    if (percentage >= 90) return 'text-red-400';
    if (percentage >= 70) return 'text-yellow-400';
    if (percentage >= 50) return 'text-blue-400';
    return 'text-green-400';
  };

  const getTableStatusColor = (occupied: number, total: number) => {
    const percentage = (occupied / total) * 100;
    if (percentage === 100) return 'bg-red-500';
    if (percentage >= 80) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const generateTimeSlots = () => {
    const slots = [];
    let current = new Date(`2000-01-01T17:00:00`);
    const end = new Date(`2000-01-01T23:00:00`);

    while (current <= end) {
      slots.push(current.toTimeString().slice(0, 5));
      current.setMinutes(current.getMinutes() + 30);
    }

    return slots;
  };

  if (!isVisible) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-gray-900 border border-yellow-500/20 rounded-2xl w-full max-w-7xl h-[85vh] overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-700">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 bg-gradient-to-r from-yellow-500 to-yellow-600 rounded-full flex items-center justify-center">
              <BarChart3 className="h-6 w-6 text-black" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">Restaurant Capacity Monitor</h2>
              <div className="flex items-center gap-4 mt-1">
                <p className="text-sm text-gray-400">Real-time restaurant status and table management</p>
                <div className="flex items-center gap-2">
                  <Activity className={`h-4 w-4 ${isRealTime ? 'text-green-400' : 'text-gray-400'}`} />
                  <span className={`text-xs ${isRealTime ? 'text-green-400' : 'text-gray-400'}`}>
                    {isRealTime ? 'Live Updates' : 'Manual Refresh'}
                  </span>
                </div>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            {/* Date and Time Selectors */}
            <div className="flex items-center gap-2">
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                className="bg-gray-800 border border-gray-600 rounded px-3 py-1 text-white text-sm"
              />
              <select
                value={selectedTime}
                onChange={(e) => setSelectedTime(e.target.value)}
                className="bg-gray-800 border border-gray-600 rounded px-3 py-1 text-white text-sm"
              >
                {generateTimeSlots().map(slot => (
                  <option key={slot} value={slot}>{slot}</option>
                ))}
              </select>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsRealTime(!isRealTime)}
              className={`border-gray-600 ${isRealTime ? 'bg-green-600 text-white' : 'text-gray-300'}`}
            >
              <Wifi className="h-4 w-4 mr-2" />
              {isRealTime ? 'Live' : 'Static'}
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={fetchCapacityData}
              disabled={isLoading}
              className="border-gray-600 text-gray-300"
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>

            <Button variant="ghost" onClick={onClose} className="text-gray-400 hover:text-white">
              ✕
            </Button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto h-full">
          {isLoading ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  className="w-12 h-12 border-4 border-yellow-500 border-t-transparent rounded-full mx-auto mb-4"
                />
                <p className="text-gray-400">Loading capacity data...</p>
              </div>
            </div>
          ) : capacityData ? (
            <div className="space-y-6">
              {/* Status Overview */}
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                <Card className="bg-gray-800 border-gray-700">
                  <CardContent className="p-6">
                    <div className="text-center">
                      <div className={`text-4xl font-bold ${getOccupancyColor(capacityData.occupancyPercentage)}`}>
                        {capacityData.occupancyPercentage}%
                      </div>
                      <div className="text-sm text-gray-400 mt-1">Overall Occupancy</div>
                      <div className="w-full bg-gray-700 rounded-full h-3 mt-3">
                        <div 
                          className="bg-gradient-to-r from-yellow-500 to-yellow-600 h-3 rounded-full transition-all duration-500"
                          style={{ width: `${capacityData.occupancyPercentage}%` }}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gray-800 border-gray-700">
                  <CardContent className="p-6">
                    <div className="text-center">
                      <div className="text-3xl font-bold text-red-400">{capacityData.occupiedSeats}</div>
                      <div className="text-sm text-gray-400 mt-1">Occupied Seats</div>
                      <div className="text-xs text-yellow-400 mt-2">
                        of {capacityData.totalCapacity} total
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gray-800 border-gray-700">
                  <CardContent className="p-6">
                    <div className="text-center">
                      <div className="text-3xl font-bold text-green-400">{capacityData.availableSeats}</div>
                      <div className="text-sm text-gray-400 mt-1">Available Seats</div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gray-800 border-gray-700">
                  <CardContent className="p-6">
                    <div className="text-center">
                      <div className="text-3xl font-bold text-blue-400">{capacityData.conflictingReservations}</div>
                      <div className="text-sm text-gray-400 mt-1">Active Reservations</div>
                      <div className="text-xs text-gray-500 mt-2">at {capacityData.time}</div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gray-800 border-gray-700">
                  <CardContent className="p-6">
                    <div className="text-center">
                      <div className="text-sm text-gray-400">Last Updated</div>
                      <div className="text-lg font-semibold text-white">
                        {lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        {lastUpdated.toLocaleDateString()}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Table Status Grid */}
              <Card className="bg-gray-800 border-gray-700">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <Users className="h-6 w-6 text-yellow-400" />
                    Table Status - {new Date(capacityData.date).toLocaleDateString()} at {capacityData.time}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
                    {Object.entries(capacityData.tableOccupancy).map(([tableType, data]) => {
                      const tableConfig = capacityData.tableTypes[tableType] || { count: 0, capacity: 0 };
                      const occupancyPercentage = (data.occupied / data.total) * 100;
                      
                      return (
                        <motion.div
                          key={tableType}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="bg-gray-700 p-6 rounded-xl"
                        >
                          <div className="text-center mb-4">
                            <h3 className="font-bold text-lg text-white capitalize mb-2">
                              {tableType.replace('_', ' ')}
                            </h3>
                            <div className="text-3xl font-bold mb-2">
                              <span className="text-red-400">{data.occupied}</span>
                              <span className="text-gray-400">/</span>
                              <span className="text-green-400">{data.total}</span>
                            </div>
                            
                            <Badge 
                              className={`mb-3 ${
                                occupancyPercentage === 100 ? 'bg-red-600' : 
                                occupancyPercentage >= 80 ? 'bg-yellow-600' : 'bg-green-600'
                              }`}
                            >
                              {Math.round(occupancyPercentage)}% Occupied
                            </Badge>
                          </div>

                          <div className="space-y-3">
                            {/* Occupancy Bar */}
                            <div className="w-full bg-gray-600 rounded-full h-4 overflow-hidden">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${occupancyPercentage}%` }}
                                transition={{ duration: 1, ease: 'easeOut' }}
                                className={`h-4 rounded-full ${getTableStatusColor(data.occupied, data.total)}`}
                              />
                            </div>

                            {/* Table Info */}
                            <div className="text-sm text-gray-300 space-y-1">
                              <div className="flex justify-between">
                                <span>Capacity per table:</span>
                                <span className="font-semibold">{tableConfig.capacity} seats</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Available tables:</span>
                                <span className="font-semibold text-green-400">{data.total - data.occupied}</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Available seats:</span>
                                <span className="font-semibold text-green-400">
                                  {(data.total - data.occupied) * tableConfig.capacity}
                                </span>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              {/* Quick Actions */}
              <Card className="bg-gray-800 border-gray-700">
                <CardHeader>
                  <CardTitle className="text-white">Quick Actions</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <Button 
                      variant="outline" 
                      className="border-green-600 text-green-400 hover:bg-green-600 hover:text-white"
                      onClick={() => alert('Reservation system integration would be implemented here')}
                    >
                      <Calendar className="h-4 w-4 mr-2" />
                      New Reservation
                    </Button>
                    
                    <Button 
                      variant="outline" 
                      className="border-blue-600 text-blue-400 hover:bg-blue-600 hover:text-white"
                      onClick={() => alert('Table management system would be implemented here')}
                    >
                      <Users className="h-4 w-4 mr-2" />
                      Manage Tables
                    </Button>
                    
                    <Button 
                      variant="outline" 
                      className="border-yellow-600 text-yellow-400 hover:bg-yellow-600 hover:text-black"
                      onClick={fetchCapacityData}
                    >
                      <RefreshCw className="h-4 w-4 mr-2" />
                      Refresh Data
                    </Button>
                    
                    <Button 
                      variant="outline" 
                      className="border-purple-600 text-purple-400 hover:bg-purple-600 hover:text-white"
                      onClick={() => alert('Analytics dashboard would be implemented here')}
                    >
                      <BarChart3 className="h-4 w-4 mr-2" />
                      View Analytics
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-400 text-lg">No capacity data available</p>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}