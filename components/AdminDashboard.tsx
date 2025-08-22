import { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { Shield, Calendar, Ticket, Users, Clock, Mail, Phone, MessageSquare, CheckCircle, XCircle, AlertCircle, BarChart3, Wifi, Activity } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { ScrollArea } from './ui/scroll-area';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface AdminDashboardProps {
  isOpen: boolean;
  onClose: () => void;
}

interface Reservation {
  id: string;
  date: string;
  time: string;
  party_size: number;
  contact_info: {
    name: string;
    email: string;
    phone: string;
  };
  special_requests?: string;
  status: string;
  source: string;
  created_at: string;
}

interface SupportTicket {
  id: string;
  subject: string;
  message: string;
  contact_info: {
    name: string;
    email: string;
    phone: string;
  };
  priority: 'low' | 'medium' | 'high';
  status: string;
  session_id: string;
  created_at: string;
  source: string;
}

export function AdminDashboard({ isOpen, onClose }: AdminDashboardProps) {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedReservation, setSelectedReservation] = useState<Reservation | null>(null);
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [capacityData, setCapacityData] = useState<any>(null);
  const [isRealTimeActive, setIsRealTimeActive] = useState(false);
  const refreshInterval = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isOpen) {
      fetchData();
      startRealTimeUpdates();
    } else {
      stopRealTimeUpdates();
    }

    return () => {
      stopRealTimeUpdates();
    };
  }, [isOpen]);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch support tickets
      const ticketsResponse = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-7cb8096c/admin/tickets`, {
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`
        }
      });

      if (ticketsResponse.ok) {
        const ticketsData = await ticketsResponse.json();
        setTickets(ticketsData.tickets || []);
      }

      // Fetch reservations
      const reservationsResponse = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-7cb8096c/admin/reservations`, {
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`
        }
      });

      if (reservationsResponse.ok) {
        const reservationsData = await reservationsResponse.json();
        setReservations(reservationsData.reservations || []);
      }

      // Fetch capacity data
      const today = new Date().toISOString().split('T')[0];
      const currentTime = new Date().toTimeString().slice(0, 5);
      const capacityResponse = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-7cb8096c/restaurant/capacity?date=${today}&time=${currentTime}`, {
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`
        }
      });

      if (capacityResponse.ok) {
        const capacityInfo = await capacityResponse.json();
        setCapacityData(capacityInfo);
      }

    } catch (error) {
      console.error('Failed to fetch admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  const startRealTimeUpdates = () => {
    setIsRealTimeActive(true);
    refreshInterval.current = setInterval(fetchData, 10000); // Refresh every 10 seconds
  };

  const stopRealTimeUpdates = () => {
    setIsRealTimeActive(false);
    if (refreshInterval.current) {
      clearInterval(refreshInterval.current);
      refreshInterval.current = null;
    }
  };

  const updateReservationStatus = async (reservationId: string, newStatus: string) => {
    // Update the reservation status locally for demo
    setReservations(prev => 
      prev.map(res => 
        res.id === reservationId ? { ...res, status: newStatus } : res
      )
    );
  };

  const updateTicketStatus = async (ticketId: string, newStatus: string) => {
    // Update the ticket status locally for demo
    setTickets(prev => 
      prev.map(ticket => 
        ticket.id === ticketId ? { ...ticket, status: newStatus } : ticket
      )
    );
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-600';
      case 'medium': return 'bg-yellow-600';
      case 'low': return 'bg-green-600';
      default: return 'bg-gray-600';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'bg-green-600';
      case 'pending': return 'bg-yellow-600';
      case 'cancelled': return 'bg-red-600';
      case 'completed': return 'bg-blue-600';
      case 'open': return 'bg-yellow-600';
      case 'closed': return 'bg-green-600';
      default: return 'bg-gray-600';
    }
  };

  if (!isOpen) return null;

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
        className="bg-gray-900 border border-yellow-500/20 rounded-2xl w-full max-w-6xl h-[80vh] overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-700">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-gradient-to-r from-yellow-500 to-yellow-600 rounded-full flex items-center justify-center">
              <Shield className="h-5 w-5 text-black" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-white">Admin Dashboard</h2>
              <div className="flex items-center gap-4">
                <p className="text-sm text-gray-400">Manage reservations and support tickets</p>
                <div className="flex items-center gap-1">
                  <Activity className={`h-4 w-4 ${isRealTimeActive ? 'text-green-400' : 'text-gray-400'}`} />
                  <span className={`text-xs ${isRealTimeActive ? 'text-green-400' : 'text-gray-400'}`}>
                    {isRealTimeActive ? 'Live Updates' : 'Static'}
                  </span>
                </div>
              </div>
            </div>
          </div>
          <Button variant="ghost" onClick={onClose} className="text-gray-400 hover:text-white">
            <XCircle className="h-5 w-5" />
          </Button>
        </div>

        {/* Content */}
        <div className="p-6">
          <Tabs defaultValue="capacity" className="w-full">
            <TabsList className="grid w-full grid-cols-3 bg-gray-800">
              <TabsTrigger value="capacity" className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4" />
                Capacity
              </TabsTrigger>
              <TabsTrigger value="reservations" className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Reservations ({reservations.length})
              </TabsTrigger>
              <TabsTrigger value="tickets" className="flex items-center gap-2">
                <Ticket className="h-4 w-4" />
                Support Tickets ({tickets.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="capacity" className="mt-6">
              {capacityData ? (
                <div className="space-y-6">
                  {/* Capacity Overview */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <Card className="bg-gray-800 border-gray-700">
                      <CardContent className="p-4">
                        <div className="text-center">
                          <div className="text-2xl font-bold text-white">{capacityData.occupancyPercentage}%</div>
                          <div className="text-sm text-gray-400">Occupancy</div>
                          <div className="w-full bg-gray-700 rounded-full h-2 mt-2">
                            <div 
                              className="bg-gradient-to-r from-yellow-500 to-yellow-600 h-2 rounded-full"
                              style={{ width: `${capacityData.occupancyPercentage}%` }}
                            ></div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                    
                    <Card className="bg-gray-800 border-gray-700">
                      <CardContent className="p-4">
                        <div className="text-center">
                          <div className="text-2xl font-bold text-white">{capacityData.occupiedSeats}</div>
                          <div className="text-sm text-gray-400">Occupied Seats</div>
                          <div className="text-xs text-yellow-400 mt-1">of {capacityData.totalCapacity}</div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="bg-gray-800 border-gray-700">
                      <CardContent className="p-4">
                        <div className="text-center">
                          <div className="text-2xl font-bold text-white">{capacityData.availableSeats}</div>
                          <div className="text-sm text-gray-400">Available Seats</div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="bg-gray-800 border-gray-700">
                      <CardContent className="p-4">
                        <div className="text-center">
                          <div className="text-2xl font-bold text-white">{capacityData.conflictingReservations}</div>
                          <div className="text-sm text-gray-400">Current Reservations</div>
                          <div className="text-xs text-gray-500 mt-1">at {capacityData.time}</div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Table Occupancy */}
                  <Card className="bg-gray-800 border-gray-700">
                    <CardHeader>
                      <CardTitle className="text-white flex items-center gap-2">
                        <Users className="h-5 w-5 text-yellow-400" />
                        Table Occupancy - {capacityData.date} at {capacityData.time}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {Object.entries(capacityData.tableOccupancy).map(([tableType, data]: [string, any]) => (
                          <div key={tableType} className="bg-gray-700 p-4 rounded-lg">
                            <div className="flex items-center justify-between mb-2">
                              <h4 className="font-medium text-white capitalize">{tableType.replace('_', ' ')}</h4>
                              <Badge variant={data.occupied === data.total ? 'destructive' : data.occupied > data.total * 0.8 ? 'default' : 'secondary'}>
                                {data.occupied}/{data.total}
                              </Badge>
                            </div>
                            <div className="w-full bg-gray-600 rounded-full h-2">
                              <div 
                                className={`h-2 rounded-full ${
                                  data.occupied === data.total ? 'bg-red-500' : 
                                  data.occupied > data.total * 0.8 ? 'bg-yellow-500' : 'bg-green-500'
                                }`}
                                style={{ width: `${(data.occupied / data.total) * 100}%` }}
                              ></div>
                            </div>
                            <div className="text-xs text-gray-400 mt-1">
                              Capacity: {capacityData.tableTypes[tableType]?.capacity || 'N/A'} seats each
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              ) : (
                <div className="text-center py-8 text-gray-400">
                  {loading ? 'Loading capacity data...' : 'No capacity data available'}
                </div>
              )}
            </TabsContent>

            <TabsContent value="reservations" className="mt-6">
              <ScrollArea className="h-[500px]">
                <div className="space-y-4">
                  {loading ? (
                    <div className="text-center py-8 text-gray-400">Loading reservations...</div>
                  ) : reservations.length === 0 ? (
                    <div className="text-center py-8 text-gray-400">No reservations found</div>
                  ) : (
                    reservations.map((reservation) => (
                      <Card key={reservation.id} className="bg-gray-800 border-gray-700">
                        <CardHeader className="pb-3">
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-white flex items-center gap-2">
                              <Users className="h-5 w-5 text-yellow-400" />
                              {reservation.contact_info.name}
                            </CardTitle>
                            <div className="flex items-center gap-2">
                              <Badge className={getStatusColor(reservation.status)}>
                                {reservation.status}
                              </Badge>
                              <Badge variant="outline" className="text-gray-300">
                                {reservation.source}
                              </Badge>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                            <div className="flex items-center gap-2 text-sm text-gray-300">
                              <Calendar className="h-4 w-4 text-yellow-400" />
                              {new Date(reservation.date).toLocaleDateString()}
                            </div>
                            <div className="flex items-center gap-2 text-sm text-gray-300">
                              <Clock className="h-4 w-4 text-yellow-400" />
                              {reservation.time}
                            </div>
                            <div className="flex items-center gap-2 text-sm text-gray-300">
                              <Users className="h-4 w-4 text-yellow-400" />
                              {reservation.party_size} guests
                            </div>
                            <div className="flex items-center gap-2 text-sm text-gray-300">
                              <Phone className="h-4 w-4 text-yellow-400" />
                              {reservation.contact_info.phone}
                            </div>
                          </div>

                          {(reservation as any).table_type && (
                            <div className="mb-4 p-3 bg-gray-700 rounded-lg">
                              <div className="flex items-center gap-2 text-sm text-gray-300">
                                <Users className="h-4 w-4 text-yellow-400" />
                                <strong>Table Assignment:</strong> 
                                <span className="capitalize">{(reservation as any).table_type.replace('_', ' ')}</span>
                                #{(reservation as any).table_number}
                              </div>
                            </div>
                          )}

                          <div className="flex items-center gap-2 text-sm text-gray-300 mb-4">
                            <Mail className="h-4 w-4 text-yellow-400" />
                            {reservation.contact_info.email}
                          </div>

                          {reservation.special_requests && (
                            <div className="mb-4 p-3 bg-gray-700 rounded-lg">
                              <p className="text-sm text-gray-300">
                                <MessageSquare className="h-4 w-4 inline mr-2 text-yellow-400" />
                                {reservation.special_requests}
                              </p>
                            </div>
                          )}

                          <div className="flex gap-2">
                            {reservation.status === 'pending' && (
                              <>
                                <Button
                                  size="sm"
                                  onClick={() => updateReservationStatus(reservation.id, 'confirmed')}
                                  className="bg-green-600 hover:bg-green-700"
                                >
                                  <CheckCircle className="h-4 w-4 mr-1" />
                                  Confirm
                                </Button>
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  onClick={() => updateReservationStatus(reservation.id, 'cancelled')}
                                >
                                  <XCircle className="h-4 w-4 mr-1" />
                                  Cancel
                                </Button>
                              </>
                            )}
                            {reservation.status === 'confirmed' && (
                              <Button
                                size="sm"
                                onClick={() => updateReservationStatus(reservation.id, 'seated')}
                                className="bg-blue-600 hover:bg-blue-700"
                              >
                                <Users className="h-4 w-4 mr-1" />
                                Mark Seated
                              </Button>
                            )}
                            {reservation.status === 'seated' && (
                              <Button
                                size="sm"
                                onClick={() => updateReservationStatus(reservation.id, 'completed')}
                                className="bg-purple-600 hover:bg-purple-700"
                              >
                                <CheckCircle className="h-4 w-4 mr-1" />
                                Complete
                              </Button>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  )}
                </div>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="tickets" className="mt-6">
              <ScrollArea className="h-[500px]">
                <div className="space-y-4">
                  {loading ? (
                    <div className="text-center py-8 text-gray-400">Loading support tickets...</div>
                  ) : tickets.length === 0 ? (
                    <div className="text-center py-8 text-gray-400">No support tickets found</div>
                  ) : (
                    tickets.map((ticket) => (
                      <Card key={ticket.id} className="bg-gray-800 border-gray-700">
                        <CardHeader className="pb-3">
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-white flex items-center gap-2">
                              <Ticket className="h-5 w-5 text-yellow-400" />
                              {ticket.subject}
                            </CardTitle>
                            <div className="flex items-center gap-2">
                              <Badge className={getPriorityColor(ticket.priority)}>
                                {ticket.priority}
                              </Badge>
                              <Badge className={getStatusColor(ticket.status)}>
                                {ticket.status}
                              </Badge>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                            <div className="flex items-center gap-2 text-sm text-gray-300">
                              <Users className="h-4 w-4 text-yellow-400" />
                              {ticket.contact_info.name}
                            </div>
                            <div className="flex items-center gap-2 text-sm text-gray-300">
                              <Mail className="h-4 w-4 text-yellow-400" />
                              {ticket.contact_info.email}
                            </div>
                            <div className="flex items-center gap-2 text-sm text-gray-300">
                              <Phone className="h-4 w-4 text-yellow-400" />
                              {ticket.contact_info.phone}
                            </div>
                          </div>

                          <div className="mb-4 p-3 bg-gray-700 rounded-lg">
                            <p className="text-sm text-gray-300">{ticket.message}</p>
                          </div>

                          <div className="flex items-center justify-between">
                            <div className="text-xs text-gray-400">
                              Created: {new Date(ticket.created_at).toLocaleString()}
                            </div>
                            <div className="flex gap-2">
                              {ticket.status === 'open' && (
                                <Button
                                  size="sm"
                                  onClick={() => updateTicketStatus(ticket.id, 'closed')}
                                  className="bg-green-600 hover:bg-green-700"
                                >
                                  <CheckCircle className="h-4 w-4 mr-1" />
                                  Close Ticket
                                </Button>
                              )}
                              <Dialog>
                                <DialogTrigger asChild>
                                  <Button size="sm" variant="outline" className="border-gray-600 text-gray-300">
                                    <MessageSquare className="h-4 w-4 mr-1" />
                                    View Details
                                  </Button>
                                </DialogTrigger>
                                <DialogContent className="bg-gray-900 border-gray-700 text-white">
                                  <DialogHeader>
                                    <DialogTitle>Ticket Details - {ticket.id}</DialogTitle>
                                  </DialogHeader>
                                  <div className="space-y-4">
                                    <div>
                                      <strong>Subject:</strong> {ticket.subject}
                                    </div>
                                    <div>
                                      <strong>Priority:</strong> 
                                      <Badge className={`ml-2 ${getPriorityColor(ticket.priority)}`}>
                                        {ticket.priority}
                                      </Badge>
                                    </div>
                                    <div>
                                      <strong>Contact:</strong> {ticket.contact_info.name} ({ticket.contact_info.email})
                                    </div>
                                    <div>
                                      <strong>Message:</strong>
                                      <div className="mt-2 p-3 bg-gray-800 rounded-lg">
                                        {ticket.message}
                                      </div>
                                    </div>
                                  </div>
                                </DialogContent>
                              </Dialog>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  )}
                </div>
              </ScrollArea>
            </TabsContent>
          </Tabs>
        </div>
      </motion.div>
    </motion.div>
  );
}