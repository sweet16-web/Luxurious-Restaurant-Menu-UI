import { Hono } from 'npm:hono'
import { cors } from 'npm:hono/cors'
import { logger } from 'npm:hono/logger'
import { createClient } from 'npm:@supabase/supabase-js@2'
import * as kv from './kv_store.tsx'

const app = new Hono()

// Middleware
app.use('*', cors({
  origin: '*',
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization'],
}))

app.use('*', logger(console.log))

// Initialize Supabase client
const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
)

// Restaurant Configuration
const RESTAURANT_CONFIG = {
  name: 'Luxe Bistro',
  totalSeats: 120,
  tables: {
    two_seater: { count: 15, capacity: 2 },
    four_seater: { count: 12, capacity: 4 },
    six_seater: { count: 8, capacity: 6 },
    eight_seater: { count: 4, capacity: 8 },
    private_dining: { count: 2, capacity: 12 }
  },
  operatingHours: {
    start: '17:00',
    end: '23:00',
    slotDuration: 30, // minutes
    turnoverTime: 90 // minutes for table turnover
  }
}

// Auth helper
async function getAuthenticatedUser(request: Request) {
  const accessToken = request.headers.get('Authorization')?.split(' ')[1]
  if (!accessToken) {
    return null
  }
  
  const { data: { user }, error } = await supabase.auth.getUser(accessToken)
  if (error || !user) {
    return null
  }
  
  return user
}

// Email notification service
async function sendEmailNotification(to: string, subject: string, htmlContent: string) {
  const emailApiKey = Deno.env.get('EMAIL_API_KEY')
  if (!emailApiKey) {
    console.log('Email API key not configured, skipping email notification')
    return false
  }

  try {
    // Using Resend API as an example - adjust based on your email provider
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${emailApiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: 'Luxe Bistro <reservations@luxebistro.com>',
        to: [to],
        subject: subject,
        html: htmlContent
      })
    })

    if (response.ok) {
      console.log(`Email sent successfully to ${to}`)
      return true
    } else {
      const error = await response.text()
      console.log(`Email send failed: ${error}`)
      return false
    }
  } catch (error) {
    console.log('Email send error:', error)
    return false
  }
}

// Table assignment logic
function findBestTable(partySize: number, requestedTime: string, existingReservations: any[]) {
  const timeSlot = requestedTime
  const conflictingReservations = existingReservations.filter(res => {
    const resTime = new Date(`2000-01-01T${res.time}:00`)
    const reqTime = new Date(`2000-01-01T${timeSlot}:00`)
    const timeDiff = Math.abs(resTime.getTime() - reqTime.getTime()) / (1000 * 60)
    return timeDiff < RESTAURANT_CONFIG.operatingHours.turnoverTime
  })

  // Count occupied tables by type
  const occupiedTables = {
    two_seater: 0,
    four_seater: 0,
    six_seater: 0,
    eight_seater: 0,
    private_dining: 0
  }

  conflictingReservations.forEach(res => {
    if (res.table_type) {
      occupiedTables[res.table_type as keyof typeof occupiedTables]++
    }
  })

  // Find best table type for party size
  let bestTable = null
  
  if (partySize <= 2 && occupiedTables.two_seater < RESTAURANT_CONFIG.tables.two_seater.count) {
    bestTable = { type: 'two_seater', number: occupiedTables.two_seater + 1 }
  } else if (partySize <= 4 && occupiedTables.four_seater < RESTAURANT_CONFIG.tables.four_seater.count) {
    bestTable = { type: 'four_seater', number: occupiedTables.four_seater + 1 }
  } else if (partySize <= 6 && occupiedTables.six_seater < RESTAURANT_CONFIG.tables.six_seater.count) {
    bestTable = { type: 'six_seater', number: occupiedTables.six_seater + 1 }
  } else if (partySize <= 8 && occupiedTables.eight_seater < RESTAURANT_CONFIG.tables.eight_seater.count) {
    bestTable = { type: 'eight_seater', number: occupiedTables.eight_seater + 1 }
  } else if (partySize <= 12 && occupiedTables.private_dining < RESTAURANT_CONFIG.tables.private_dining.count) {
    bestTable = { type: 'private_dining', number: occupiedTables.private_dining + 1 }
  }

  return bestTable
}

// Advanced availability checking with table assignment
async function checkAdvancedAvailability(date: string) {
  try {
    // Get all reservations for the date
    const { data: authReservations } = await supabase
      .from('reservations')
      .select('time, party_size, table_type, table_number')
      .eq('date', date)
      .neq('status', 'cancelled')

    const { data: guestReservations } = await supabase
      .from('guest_reservations')
      .select('time, party_size')
      .eq('date', date)
      .neq('status', 'cancelled')

    const allReservations = [
      ...(authReservations || []),
      ...(guestReservations || []).map(res => ({ ...res, table_type: null, table_number: null }))
    ]

    // Generate time slots
    const timeSlots = []
    let currentTime = new Date(`2000-01-01T${RESTAURANT_CONFIG.operatingHours.start}:00`)
    const endTime = new Date(`2000-01-01T${RESTAURANT_CONFIG.operatingHours.end}:00`)

    while (currentTime < endTime) {
      const timeString = currentTime.toTimeString().slice(0, 5)
      
      // Calculate available capacity for each party size
      const availability = {
        time: timeString,
        capacityByPartySize: {
          '1-2': 0,
          '3-4': 0,
          '5-6': 0,
          '7-8': 0,
          '9-12': 0
        },
        totalAvailableSeats: 0
      }

      // Check each table type
      Object.entries(RESTAURANT_CONFIG.tables).forEach(([tableType, config]) => {
        const conflictingReservations = allReservations.filter(res => {
          const resTime = new Date(`2000-01-01T${res.time}:00`)
          const slotTime = new Date(`2000-01-01T${timeString}:00`)
          const timeDiff = Math.abs(resTime.getTime() - slotTime.getTime()) / (1000 * 60)
          return timeDiff < RESTAURANT_CONFIG.operatingHours.turnoverTime
        })

        const occupiedTablesOfType = conflictingReservations.filter(res => 
          res.table_type === tableType || (!res.table_type && findBestTable(res.party_size, res.time, conflictingReservations)?.type === tableType)
        ).length

        const availableTablesOfType = Math.max(0, config.count - occupiedTablesOfType)
        const availableSeats = availableTablesOfType * config.capacity

        // Distribute capacity to party size ranges
        if (config.capacity >= 12) {
          availability.capacityByPartySize['9-12'] += availableTablesOfType
        } else if (config.capacity >= 8) {
          availability.capacityByPartySize['7-8'] += availableTablesOfType
        } else if (config.capacity >= 6) {
          availability.capacityByPartySize['5-6'] += availableTablesOfType
        } else if (config.capacity >= 4) {
          availability.capacityByPartySize['3-4'] += availableTablesOfType
        } else {
          availability.capacityByPartySize['1-2'] += availableTablesOfType
        }

        availability.totalAvailableSeats += availableSeats
      })

      timeSlots.push(availability)
      currentTime.setMinutes(currentTime.getMinutes() + RESTAURANT_CONFIG.operatingHours.slotDuration)
    }

    return timeSlots
  } catch (error) {
    console.log('Advanced availability check error:', error)
    return []
  }
}

// Real-time chat message broadcasting
async function broadcastChatMessage(sessionId: string, message: any) {
  try {
    // Store in KV for persistence
    await kv.set(`realtime_chat:${sessionId}:${Date.now()}`, message)
    
    // Broadcast using Supabase realtime (simulate channel broadcast)
    console.log(`Broadcasting message to session ${sessionId}:`, message)
    
    // In a real implementation, you would use Supabase's realtime channels
    return true
  } catch (error) {
    console.log('Broadcast error:', error)
    return false
  }
}

// Routes
app.get('/make-server-7cb8096c/health', (c) => {
  return c.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// Auth Routes
app.post('/make-server-7cb8096c/auth/signup', async (c) => {
  try {
    const { email, password, fullName, phone } = await c.req.json()
    
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { 
        full_name: fullName,
        phone: phone 
      },
      // Automatically confirm the user's email since an email server hasn't been configured.
      email_confirm: true
    })
    
    if (error) {
      console.log('Signup error:', error)
      return c.json({ error: error.message }, 400)
    }
    
    // Create profile record
    if (data.user) {
      const { error: profileError } = await supabase
        .from('profiles')
        .insert({
          id: data.user.id,
          email: data.user.email!,
          full_name: fullName,
          phone: phone
        })
      
      if (profileError) {
        console.log('Profile creation error:', profileError)
      }
    }
    
    return c.json({ 
      user: data.user,
      message: 'User created successfully' 
    })
  } catch (error) {
    console.log('Signup error:', error)
    return c.json({ error: 'Internal server error during signup' }, 500)
  }
})

// Order Routes
app.post('/make-server-7cb8096c/orders', async (c) => {
  try {
    const user = await getAuthenticatedUser(c.req.raw)
    if (!user) {
      return c.json({ error: 'Unauthorized - please sign in to place orders' }, 401)
    }
    
    const { items, totalAmount, orderType, specialInstructions } = await c.req.json()
    
    const { data, error } = await supabase
      .from('orders')
      .insert({
        user_id: user.id,
        items,
        total_amount: totalAmount,
        order_type: orderType,
        special_instructions: specialInstructions,
        status: 'pending'
      })
      .select()
      .single()
    
    if (error) {
      console.log('Order creation error:', error)
      return c.json({ error: 'Failed to create order' }, 500)
    }
    
    return c.json({ order: data, message: 'Order placed successfully' })
  } catch (error) {
    console.log('Order creation error:', error)
    return c.json({ error: 'Internal server error while creating order' }, 500)
  }
})

app.get('/make-server-7cb8096c/orders', async (c) => {
  try {
    const user = await getAuthenticatedUser(c.req.raw)
    if (!user) {
      return c.json({ error: 'Unauthorized - please sign in to view orders' }, 401)
    }
    
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
    
    if (error) {
      console.log('Orders fetch error:', error)
      return c.json({ error: 'Failed to fetch orders' }, 500)
    }
    
    return c.json({ orders: data })
  } catch (error) {
    console.log('Orders fetch error:', error)
    return c.json({ error: 'Internal server error while fetching orders' }, 500)
  }
})

app.put('/make-server-7cb8096c/orders/:id/status', async (c) => {
  try {
    const user = await getAuthenticatedUser(c.req.raw)
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401)
    }
    
    const orderId = c.req.param('id')
    const { status } = await c.req.json()
    
    const { data, error } = await supabase
      .from('orders')
      .update({ 
        status,
        updated_at: new Date().toISOString()
      })
      .eq('id', orderId)
      .eq('user_id', user.id)
      .select()
      .single()
    
    if (error) {
      console.log('Order status update error:', error)
      return c.json({ error: 'Failed to update order status' }, 500)
    }
    
    return c.json({ order: data, message: 'Order status updated' })
  } catch (error) {
    console.log('Order status update error:', error)
    return c.json({ error: 'Internal server error while updating order status' }, 500)
  }
})

// Reservation Routes
app.post('/make-server-7cb8096c/reservations', async (c) => {
  try {
    const user = await getAuthenticatedUser(c.req.raw)
    if (!user) {
      return c.json({ error: 'Unauthorized - please sign in to make reservations' }, 401)
    }
    
    const { date, time, partySize, specialRequests } = await c.req.json()
    
    // Check availability (simplified - you could implement more complex table management)
    const { data: existingReservations } = await supabase
      .from('reservations')
      .select('*')
      .eq('date', date)
      .eq('time', time)
      .neq('status', 'cancelled')
    
    if (existingReservations && existingReservations.length >= 10) {
      return c.json({ error: 'No tables available for the selected time' }, 400)
    }
    
    const { data, error } = await supabase
      .from('reservations')
      .insert({
        user_id: user.id,
        date,
        time,
        party_size: partySize,
        special_requests: specialRequests,
        status: 'pending'
      })
      .select()
      .single()
    
    if (error) {
      console.log('Reservation creation error:', error)
      return c.json({ error: 'Failed to create reservation' }, 500)
    }
    
    return c.json({ 
      reservation: data, 
      message: 'Reservation request submitted successfully' 
    })
  } catch (error) {
    console.log('Reservation creation error:', error)
    return c.json({ error: 'Internal server error while creating reservation' }, 500)
  }
})

app.get('/make-server-7cb8096c/reservations', async (c) => {
  try {
    const user = await getAuthenticatedUser(c.req.raw)
    if (!user) {
      return c.json({ error: 'Unauthorized - please sign in to view reservations' }, 401)
    }
    
    const { data, error } = await supabase
      .from('reservations')
      .select('*')
      .eq('user_id', user.id)
      .order('date', { ascending: true })
    
    if (error) {
      console.log('Reservations fetch error:', error)
      return c.json({ error: 'Failed to fetch reservations' }, 500)
    }
    
    return c.json({ reservations: data })
  } catch (error) {
    console.log('Reservations fetch error:', error)
    return c.json({ error: 'Internal server error while fetching reservations' }, 500)
  }
})

// Cart management using KV store
app.post('/make-server-7cb8096c/cart/save', async (c) => {
  try {
    const user = await getAuthenticatedUser(c.req.raw)
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401)
    }
    
    const { cartItems } = await c.req.json()
    
    await kv.set(`cart:${user.id}`, cartItems)
    
    return c.json({ message: 'Cart saved successfully' })
  } catch (error) {
    console.log('Cart save error:', error)
    return c.json({ error: 'Failed to save cart' }, 500)
  }
})

app.get('/make-server-7cb8096c/cart/:userId', async (c) => {
  try {
    const user = await getAuthenticatedUser(c.req.raw)
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401)
    }
    
    const userId = c.req.param('userId')
    
    if (user.id !== userId) {
      return c.json({ error: 'Forbidden - can only access your own cart' }, 403)
    }
    
    const cartItems = await kv.get(`cart:${userId}`)
    
    return c.json({ cartItems: cartItems || [] })
  } catch (error) {
    console.log('Cart fetch error:', error)
    return c.json({ error: 'Failed to fetch cart' }, 500)
  }
})

// Menu management using KV store
app.get('/make-server-7cb8096c/menu', async (c) => {
  try {
    const menuItems = await kv.get('menu_items')
    
    if (!menuItems) {
      // Initialize with default menu if not exists
      const defaultMenu = [
        {
          id: 1,
          name: "Truffle Arancini",
          description: "Crispy risotto balls with black truffle and parmesan",
          price: 24,
          image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=400&h=300&fit=crop",
          ingredients: "Arborio rice, black truffle, parmesan, herbs",
          chefRecommendation: "Perfect start to your culinary journey",
          category: 'appetizers',
          available: true
        },
        {
          id: 2,
          name: "Wagyu Beef Tenderloin",
          description: "Premium cut with roasted vegetables and red wine jus",
          price: 89,
          image: "https://images.unsplash.com/photo-1558030006-450675393462?w=400&h=300&fit=crop",
          ingredients: "A5 Wagyu, seasonal vegetables, red wine reduction",
          chefRecommendation: "Our signature dish, aged to perfection",
          category: 'mainCourses',
          available: true
        }
        // Add more default items as needed
      ]
      
      await kv.set('menu_items', defaultMenu)
      return c.json({ menuItems: defaultMenu })
    }
    
    return c.json({ menuItems })
  } catch (error) {
    console.log('Menu fetch error:', error)
    return c.json({ error: 'Failed to fetch menu' }, 500)
  }
})

// Chatbot Routes
app.post('/make-server-7cb8096c/chat/message', async (c) => {
  try {
    const { message, language = 'en', sessionId } = await c.req.json()
    
    // Store chat message
    const chatKey = `chat:${sessionId || 'anonymous'}:${Date.now()}`
    await kv.set(chatKey, {
      message,
      language,
      timestamp: new Date().toISOString(),
      sender: 'user'
    })
    
    // Generate response based on message content
    let response = await generateChatResponse(message, language)
    
    // Store bot response
    const responseKey = `chat:${sessionId || 'anonymous'}:${Date.now() + 1}`
    await kv.set(responseKey, {
      message: response.text,
      language,
      timestamp: new Date().toISOString(),
      sender: 'bot',
      action: response.action || null,
      data: response.data || null
    })
    
    return c.json({ 
      response: response.text,
      action: response.action,
      data: response.data,
      sessionId: sessionId || 'anonymous'
    })
  } catch (error) {
    console.log('Chat message error:', error)
    return c.json({ error: 'Failed to process chat message' }, 500)
  }
})

app.get('/make-server-7cb8096c/chat/history/:sessionId', async (c) => {
  try {
    const sessionId = c.req.param('sessionId')
    const chatHistory = await kv.getByPrefix(`chat:${sessionId}:`)
    
    return c.json({ 
      history: chatHistory.sort((a, b) => 
        new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
      )
    })
  } catch (error) {
    console.log('Chat history error:', error)
    return c.json({ error: 'Failed to fetch chat history' }, 500)
  }
})

// Chatbot reservation booking
app.post('/make-server-7cb8096c/chat/reservation', async (c) => {
  try {
    const { date, time, partySize, specialRequests, contactInfo, sessionId } = await c.req.json()
    
    // Get existing reservations for table assignment
    const { data: existingReservations } = await supabase
      .from('guest_reservations')
      .select('*')
      .eq('date', date)
      .neq('status', 'cancelled')
    
    // Find best table for the party
    const tableAssignment = findBestTable(partySize, time, existingReservations || [])
    
    if (!tableAssignment) {
      return c.json({ error: 'No tables available for the requested time and party size' }, 400)
    }
    
    // Create guest reservation with table assignment
    const { data, error } = await supabase
      .from('guest_reservations')
      .insert({
        date,
        time,
        party_size: partySize,
        special_requests: specialRequests,
        contact_info: contactInfo,
        session_id: sessionId,
        status: 'pending',
        source: 'chatbot',
        table_type: tableAssignment.type,
        table_number: tableAssignment.number
      })
      .select()
      .single()
    
    if (error) {
      console.log('Chat reservation error:', error)
      return c.json({ error: 'Failed to create reservation' }, 500)
    }
    
    // Send email notification
    const emailContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #f59e0b, #d97706); padding: 20px; text-align: center;">
          <h1 style="color: white; margin: 0;">Luxe Bistro</h1>
          <p style="color: #fef3c7; margin: 5px 0;">New Reservation Request</p>
        </div>
        <div style="padding: 30px; background: #f9fafb;">
          <h2 style="color: #374151;">Reservation Details</h2>
          <div style="background: white; padding: 20px; border-radius: 8px; border-left: 4px solid #f59e0b;">
            <p><strong>Guest:</strong> ${contactInfo.name}</p>
            <p><strong>Date:</strong> ${new Date(date).toLocaleDateString()}</p>
            <p><strong>Time:</strong> ${time}</p>
            <p><strong>Party Size:</strong> ${partySize} people</p>
            <p><strong>Table:</strong> ${tableAssignment.type.replace('_', ' ')} #${tableAssignment.number}</p>
            <p><strong>Contact:</strong> ${contactInfo.email} | ${contactInfo.phone}</p>
            ${specialRequests ? `<p><strong>Special Requests:</strong> ${specialRequests}</p>` : ''}
          </div>
          <div style="margin-top: 20px; text-align: center;">
            <p style="color: #6b7280;">Confirmation ID: ${data.id}</p>
          </div>
        </div>
      </div>
    `
    
    // Send email to restaurant
    await sendEmailNotification(
      'reservations@luxebistro.com',
      `New Reservation - ${contactInfo.name} - ${date} ${time}`,
      emailContent
    )
    
    // Send confirmation email to guest
    const guestEmailContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #f59e0b, #d97706); padding: 20px; text-align: center;">
          <h1 style="color: white; margin: 0;">Luxe Bistro</h1>
          <p style="color: #fef3c7; margin: 5px 0;">Reservation Confirmation</p>
        </div>
        <div style="padding: 30px; background: #f9fafb;">
          <h2 style="color: #374151;">Thank you, ${contactInfo.name}!</h2>
          <p>Your reservation request has been received and is being processed.</p>
          <div style="background: white; padding: 20px; border-radius: 8px; border-left: 4px solid #f59e0b;">
            <p><strong>Date:</strong> ${new Date(date).toLocaleDateString()}</p>
            <p><strong>Time:</strong> ${time}</p>
            <p><strong>Party Size:</strong> ${partySize} people</p>
            <p><strong>Confirmation ID:</strong> ${data.id}</p>
          </div>
          <p style="margin-top: 20px;">We'll contact you within 24 hours to confirm your reservation. If you have any questions, please call us at (555) 123-LUXE.</p>
        </div>
      </div>
    `
    
    await sendEmailNotification(
      contactInfo.email,
      `Reservation Confirmation - Luxe Bistro - ${date}`,
      guestEmailContent
    )
    
    // Store confirmation in chat and broadcast
    const confirmationMessage = {
      message: `Reservation confirmed for ${partySize} people on ${date} at ${time}. Table ${tableAssignment.type.replace('_', ' ')} #${tableAssignment.number} assigned. Confirmation ID: ${data.id}`,
      timestamp: new Date().toISOString(),
      sender: 'bot',
      type: 'reservation_confirmation',
      data: { reservation: data, tableAssignment }
    }
    
    const confirmationKey = `chat:${sessionId}:${Date.now()}`
    await kv.set(confirmationKey, confirmationMessage)
    
    // Broadcast real-time update
    await broadcastChatMessage(sessionId, confirmationMessage)
    
    return c.json({ 
      reservation: data, 
      tableAssignment,
      message: 'Reservation created successfully via chat'
    })
  } catch (error) {
    console.log('Chat reservation error:', error)
    return c.json({ error: 'Internal server error while creating reservation' }, 500)
  }
})

// Support ticket creation
app.post('/make-server-7cb8096c/support/ticket', async (c) => {
  try {
    const { subject, message, contactInfo, priority = 'medium', sessionId } = await c.req.json()
    
    const ticketId = `TKT-${Date.now()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`
    
    const ticketData = {
      id: ticketId,
      subject,
      message,
      contact_info: contactInfo,
      priority,
      status: 'open',
      session_id: sessionId,
      created_at: new Date().toISOString(),
      source: 'chatbot'
    }
    
    // Store ticket in KV store
    await kv.set(`support_ticket:${ticketId}`, ticketData)
    
    // Also store in tickets list for admin access
    const existingTickets = await kv.get('support_tickets') || []
    existingTickets.push(ticketData)
    await kv.set('support_tickets', existingTickets)
    
    // Send email notification to support team
    const supportEmailContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #ef4444, #dc2626); padding: 20px; text-align: center;">
          <h1 style="color: white; margin: 0;">Luxe Bistro</h1>
          <p style="color: #fecaca; margin: 5px 0;">New Support Ticket</p>
        </div>
        <div style="padding: 30px; background: #f9fafb;">
          <h2 style="color: #374151;">Ticket Details</h2>
          <div style="background: white; padding: 20px; border-radius: 8px; border-left: 4px solid #ef4444;">
            <p><strong>Ticket ID:</strong> ${ticketId}</p>
            <p><strong>Priority:</strong> <span style="color: ${priority === 'high' ? '#ef4444' : priority === 'medium' ? '#f59e0b' : '#10b981'}">${priority.toUpperCase()}</span></p>
            <p><strong>Subject:</strong> ${subject}</p>
            <p><strong>Customer:</strong> ${contactInfo.name}</p>
            <p><strong>Contact:</strong> ${contactInfo.email} | ${contactInfo.phone}</p>
            <div style="margin-top: 15px; padding: 15px; background: #f3f4f6; border-radius: 4px;">
              <strong>Message:</strong>
              <p style="margin-top: 10px;">${message}</p>
            </div>
          </div>
        </div>
      </div>
    `
    
    await sendEmailNotification(
      'support@luxebistro.com',
      `[${priority.toUpperCase()}] Support Ticket ${ticketId} - ${subject}`,
      supportEmailContent
    )
    
    // Send confirmation email to customer
    const customerEmailContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #f59e0b, #d97706); padding: 20px; text-align: center;">
          <h1 style="color: white; margin: 0;">Luxe Bistro</h1>
          <p style="color: #fef3c7; margin: 5px 0;">Support Ticket Created</p>
        </div>
        <div style="padding: 30px; background: #f9fafb;">
          <h2 style="color: #374151;">Thank you, ${contactInfo.name}!</h2>
          <p>We've received your support request and our team will get back to you within 24 hours.</p>
          <div style="background: white; padding: 20px; border-radius: 8px; border-left: 4px solid #f59e0b;">
            <p><strong>Ticket ID:</strong> ${ticketId}</p>
            <p><strong>Subject:</strong> ${subject}</p>
            <p><strong>Priority:</strong> ${priority}</p>
          </div>
          <p style="margin-top: 20px;">Please reference ticket ID ${ticketId} in any future communication about this issue.</p>
        </div>
      </div>
    `
    
    await sendEmailNotification(
      contactInfo.email,
      `Support Ticket Confirmation - ${ticketId}`,
      customerEmailContent
    )
    
    // Store confirmation in chat and broadcast
    const confirmationMessage = {
      message: `Support ticket created successfully. Ticket ID: ${ticketId}. Our team will contact you within 24 hours.`,
      timestamp: new Date().toISOString(),
      sender: 'bot',
      type: 'ticket_confirmation',
      data: { ticket: ticketData }
    }
    
    const confirmationKey = `chat:${sessionId}:${Date.now()}`
    await kv.set(confirmationKey, confirmationMessage)
    
    // Broadcast real-time update
    await broadcastChatMessage(sessionId, confirmationMessage)
    
    return c.json({ 
      ticket: ticketData,
      message: 'Support ticket created successfully'
    })
  } catch (error) {
    console.log('Support ticket error:', error)
    return c.json({ error: 'Failed to create support ticket' }, 500)
  }
})

// Get available time slots for reservations with advanced capacity management
app.get('/make-server-7cb8096c/reservations/availability/:date', async (c) => {
  try {
    const date = c.req.param('date')
    const partySize = parseInt(c.req.query('partySize') || '2')
    
    const availability = await checkAdvancedAvailability(date)
    
    // Filter slots based on party size and add recommendation
    const suitableSlots = availability.filter(slot => {
      if (partySize <= 2) return slot.capacityByPartySize['1-2'] > 0
      if (partySize <= 4) return slot.capacityByPartySize['3-4'] > 0 || slot.capacityByPartySize['1-2'] > 0
      if (partySize <= 6) return slot.capacityByPartySize['5-6'] > 0 || slot.capacityByPartySize['3-4'] > 0
      if (partySize <= 8) return slot.capacityByPartySize['7-8'] > 0 || slot.capacityByPartySize['5-6'] > 0
      return slot.capacityByPartySize['9-12'] > 0
    }).map(slot => ({
      time: slot.time,
      available: true,
      totalAvailableSeats: slot.totalAvailableSeats,
      recommended: slot.totalAvailableSeats > RESTAURANT_CONFIG.totalSeats * 0.3 // Mark as recommended if >30% capacity available
    }))
    
    return c.json({ 
      availability: suitableSlots,
      restaurantCapacity: RESTAURANT_CONFIG.totalSeats,
      partySize
    })
  } catch (error) {
    console.log('Availability check error:', error)
    return c.json({ error: 'Failed to check availability' }, 500)
  }
})

// Get detailed restaurant capacity information
app.get('/make-server-7cb8096c/restaurant/capacity', async (c) => {
  try {
    const date = c.req.query('date') || new Date().toISOString().split('T')[0]
    const time = c.req.query('time') || '19:00'
    
    // Get reservations for the specific time slot
    const { data: authReservations } = await supabase
      .from('reservations')
      .select('*')
      .eq('date', date)
      .neq('status', 'cancelled')
    
    const { data: guestReservations } = await supabase
      .from('guest_reservations')
      .select('*')
      .eq('date', date)
      .neq('status', 'cancelled')
    
    const allReservations = [...(authReservations || []), ...(guestReservations || [])]
    
    // Filter reservations that conflict with the requested time
    const conflictingReservations = allReservations.filter(res => {
      const resTime = new Date(`2000-01-01T${res.time}:00`)
      const reqTime = new Date(`2000-01-01T${time}:00`)
      const timeDiff = Math.abs(resTime.getTime() - reqTime.getTime()) / (1000 * 60)
      return timeDiff < RESTAURANT_CONFIG.operatingHours.turnoverTime
    })
    
    // Calculate table occupancy
    const tableOccupancy = {
      two_seater: { occupied: 0, total: RESTAURANT_CONFIG.tables.two_seater.count },
      four_seater: { occupied: 0, total: RESTAURANT_CONFIG.tables.four_seater.count },
      six_seater: { occupied: 0, total: RESTAURANT_CONFIG.tables.six_seater.count },
      eight_seater: { occupied: 0, total: RESTAURANT_CONFIG.tables.eight_seater.count },
      private_dining: { occupied: 0, total: RESTAURANT_CONFIG.tables.private_dining.count }
    }
    
    conflictingReservations.forEach(res => {
      if (res.table_type && tableOccupancy[res.table_type as keyof typeof tableOccupancy]) {
        tableOccupancy[res.table_type as keyof typeof tableOccupancy].occupied++
      }
    })
    
    // Calculate total occupancy
    const totalOccupiedSeats = conflictingReservations.reduce((sum, res) => sum + res.party_size, 0)
    const occupancyPercentage = (totalOccupiedSeats / RESTAURANT_CONFIG.totalSeats) * 100
    
    return c.json({
      date,
      time,
      tableOccupancy,
      totalCapacity: RESTAURANT_CONFIG.totalSeats,
      occupiedSeats: totalOccupiedSeats,
      availableSeats: RESTAURANT_CONFIG.totalSeats - totalOccupiedSeats,
      occupancyPercentage: Math.round(occupancyPercentage),
      conflictingReservations: conflictingReservations.length,
      tableTypes: RESTAURANT_CONFIG.tables
    })
  } catch (error) {
    console.log('Capacity info error:', error)
    return c.json({ error: 'Failed to get capacity information' }, 500)
  }
})

// Real-time chat endpoints
app.get('/make-server-7cb8096c/chat/realtime/:sessionId', async (c) => {
  try {
    const sessionId = c.req.param('sessionId')
    const since = c.req.query('since') || '0'
    
    // Get messages since the timestamp
    const messages = await kv.getByPrefix(`realtime_chat:${sessionId}:`)
    const recentMessages = messages.filter(msg => 
      parseInt(msg.timestamp || '0') > parseInt(since)
    )
    
    return c.json({ messages: recentMessages })
  } catch (error) {
    console.log('Real-time chat error:', error)
    return c.json({ error: 'Failed to get real-time messages' }, 500)
  }
})

app.post('/make-server-7cb8096c/chat/broadcast', async (c) => {
  try {
    const { sessionId, message, sender = 'staff' } = await c.req.json()
    
    const broadcastMessage = {
      message,
      sender,
      timestamp: new Date().toISOString(),
      type: 'staff_message'
    }
    
    await broadcastChatMessage(sessionId, broadcastMessage)
    
    return c.json({ success: true, message: 'Message broadcasted' })
  } catch (error) {
    console.log('Broadcast error:', error)
    return c.json({ error: 'Failed to broadcast message' }, 500)
  }
})

// Generate dynamic chat responses
async function generateChatResponse(message: string, language: string) {
  const lowerMessage = message.toLowerCase()
  
  const responses = {
    en: {
      greeting: "Hello! I'm the Luxe Bistro assistant. How can I help you today?",
      menu: "Our menu features exquisite dishes crafted by award-winning chefs. We offer appetizers, main courses, desserts, and a curated selection of beverages. Each dish uses the finest seasonal ingredients. Would you like me to show you specific categories or recommend something special?",
      hours: "We're open Tuesday through Sunday from 5:00 PM to 11:00 PM. We're closed on Mondays for preparation and staff training. Would you like to make a reservation?",
      specials: "Today's specials include our signature Truffle Risotto with aged parmesan, Pan-Seared Duck Breast with cherry gastrique, and our famous Chocolate Soufflé. Our sommelier has selected exceptional wine pairings for each dish. Shall I help you make a reservation to try these?",
      reservations: "I'd be happy to help you make a reservation! Could you please provide: 1) Your preferred date, 2) Time, 3) Number of guests, and 4) Any special requests? I can check availability and book your table right away.",
      location: "Luxe Bistro is located in the heart of the city's cultural district at 123 Gourmet Avenue. We're easily accessible by public transport and offer complimentary valet parking. The restaurant features panoramic city views and an elegant atmosphere.",
      support: "I understand you need additional assistance. Let me create a support ticket for you. Could you please provide: 1) Your name and contact information, 2) A brief description of your inquiry or issue? Our team will get back to you within 24 hours.",
      default: "I'd be happy to help you with information about our menu, reservations, location, or any other questions about Luxe Bistro. You can also ask me to make a reservation or create a support ticket if you need additional assistance."
    },
    tr: {
      greeting: "Merhaba! Ben Luxe Bistro asistanıyım. Size nasıl yardımcı olabilirim?",
      menu: "Menümüz ödüllü şeflerimiz tarafından hazırlanan olağanüstü yemekler içerir. Mezeler, ana yemekler, tatlılar ve özenle seçilmiş içecekler sunuyoruz. Her yemek en kaliteli mevsimlik malzemelerle hazırlanır.",
      hours: "Salı-Pazar 17:00-23:00 saatleri arasında açığız. Pazartesi günleri hazırlık için kapalıyız. Rezervasyon yapmak ister misiniz?",
      specials: "Bugünün özel menüsünde trüf risotto, ördek göğsü ve çikolata soufflé var. Rezervasyon yapmak ister misiniz?",
      reservations: "Rezervasyon yapmaktan memnuniyet duyarım! Lütfen şunları belirtin: 1) Tarih, 2) Saat, 3) Kişi sayısı, 4) Özel istekler",
      location: "Luxe Bistro şehrin kültür bölgesinde, Gourmet Caddesi 123'te yer alıyor.",
      support: "Ek yardıma ihtiyacınız olduğunu anlıyorum. Size bir destek talebi oluşturayım.",
      default: "Menümüz, rezervasyonlar, lokasyon veya Luxe Bistro hakkında sorularınız için buradayım."
    },
    ar: {
      greeting: "مرحباً! أنا مساعد مطعم لوكس بيسترو. كيف يمكنني مساعدتك؟",
      menu: "تتضمن قائمتنا أطباقاً استثنائية من إعداد طهاة حائزين على جوائز.",
      hours: "نحن مفتوحون من الثلاثاء إلى الأحد من 5:00 مساءً إلى 11:00 مساءً.",
      specials: "عروض اليوم تشمل ريزوتو الكمأة وصدر البط وسوفليه الشوكولاتة.",
      reservations: "سأكون سعيداً لمساعدتك في الحجز! يرجى تقديم التاريخ والوقت وعدد الأشخاص.",
      location: "يقع لوكس بيسترو في قلب المنطقة الثقافية.",
      support: "أفهم أنك تحتاج مساعدة إضافية. دعني أنشئ تذكرة دعم لك.",
      default: "يمكنني مساعدتك بمعلومات عن القائمة أو الحجوزات أو الموقع."
    },
    fr: {
      greeting: "Bonjour! Je suis l'assistant du Luxe Bistro. Comment puis-je vous aider?",
      menu: "Notre menu propose des plats exceptionnels préparés par des chefs primés.",
      hours: "Nous sommes ouverts du mardi au dimanche de 17h00 à 23h00.",
      specials: "Les spécialités d'aujourd'hui incluent le risotto aux truffes et le magret de canard.",
      reservations: "Je serais ravi de vous aider avec une réservation! Veuillez fournir la date, l'heure et le nombre de personnes.",
      location: "Luxe Bistro est situé au cœur du quartier culturel.",
      support: "Je comprends que vous avez besoin d'aide supplémentaire. Permettez-moi de créer un ticket de support.",
      default: "Je peux vous aider avec des informations sur notre menu, réservations ou emplacement."
    }
  }
  
  const resp = responses[language as keyof typeof responses] || responses.en
  
  // Determine response type and action
  if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) {
    return { text: resp.greeting }
  } else if (lowerMessage.includes('menu') || lowerMessage.includes('food') || lowerMessage.includes('dish')) {
    return { text: resp.menu, action: 'show_menu' }
  } else if (lowerMessage.includes('hour') || lowerMessage.includes('open') || lowerMessage.includes('time')) {
    return { text: resp.hours, action: 'suggest_reservation' }
  } else if (lowerMessage.includes('special') || lowerMessage.includes('today')) {
    return { text: resp.specials, action: 'suggest_reservation' }
  } else if (lowerMessage.includes('reservation') || lowerMessage.includes('book') || lowerMessage.includes('table')) {
    return { text: resp.reservations, action: 'start_reservation' }
  } else if (lowerMessage.includes('location') || lowerMessage.includes('where') || lowerMessage.includes('address')) {
    return { text: resp.location, action: 'show_location' }
  } else if (lowerMessage.includes('help') || lowerMessage.includes('support') || lowerMessage.includes('problem') || lowerMessage.includes('issue')) {
    return { text: resp.support, action: 'create_ticket' }
  } else {
    return { text: resp.default }
  }
}

// Admin endpoints
app.get('/make-server-7cb8096c/admin/tickets', async (c) => {
  try {
    const tickets = await kv.get('support_tickets') || []
    return c.json({ tickets })
  } catch (error) {
    console.log('Admin tickets fetch error:', error)
    return c.json({ error: 'Failed to fetch tickets' }, 500)
  }
})

app.get('/make-server-7cb8096c/admin/reservations', async (c) => {
  try {
    // Fetch both authenticated and guest reservations
    const { data: authReservations } = await supabase
      .from('reservations')
      .select('*')
      .order('date', { ascending: true })
    
    const { data: guestReservations } = await supabase
      .from('guest_reservations')
      .select('*')
      .order('date', { ascending: true })
    
    const allReservations = [...(authReservations || []), ...(guestReservations || [])]
    
    return c.json({ reservations: allReservations })
  } catch (error) {
    console.log('Admin reservations fetch error:', error)
    return c.json({ error: 'Failed to fetch reservations' }, 500)
  }
})

// Initialize guest reservations table structure in KV if needed
async function initializeGuestReservations() {
  const existing = await kv.get('guest_reservations_initialized')
  if (!existing) {
    await kv.set('guest_reservations_initialized', true)
    console.log('Guest reservations system initialized')
  }
}

// Initialize on startup
initializeGuestReservations()

// Error handling
app.onError((err, c) => {
  console.error('Server error:', err)
  return c.json({ error: 'Internal server error' }, 500)
})

// 404 handler
app.notFound((c) => {
  return c.json({ error: 'Route not found' }, 404)
})

Deno.serve(app.fetch)