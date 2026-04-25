import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

export type RequestStatus = "new" | "in_progress" | "completed";
export type ServiceType =
  | "food"
  | "cleaning"
  | "wifi"
  | "maintenance"
  | "transport"
  | "booking"
  | "laundry"
  | "items"
  | "reception";

export interface GuestRequest {
  id: string;
  roomNumber: string;
  serviceType: ServiceType;
  title: string;
  description: string;
  status: RequestStatus;
  createdAt: string;
  updatedAt: string;
  priority: "normal" | "high" | "urgent";
}

export interface ChatMessage {
  id: string;
  roomNumber: string;
  guestName: string;
  message: string;
  timestamp: string;
  isRead: boolean;
  isStaff: boolean;
}

export interface MenuItem {
  id: string;
  name: string;
  category: string;
  price: number;
  available: boolean;
  description: string;
}

export interface WifiNetwork {
  id: string;
  ssid: string;
  password: string;
  area: string;
  isActive: boolean;
  qrImage?: string;
}

export interface StaffMember {
  id: string;
  name: string;
  role: string;
  department: string;
  isActive: boolean;
}

interface AppContextType {
  requests: GuestRequest[];
  pendingPopup: GuestRequest | null;
  chatMessages: ChatMessage[];
  menuItems: MenuItem[];
  wifiNetworks: WifiNetwork[];
  staff: StaffMember[];
  isLoggedIn: boolean;
  staffName: string;
  notificationCount: number;
  acceptRequest: (id: string) => void;
  declineRequest: (id: string) => void;
  completeRequest: (id: string) => void;
  dismissPopup: () => void;
  addRequest: (req: Omit<GuestRequest, "id" | "createdAt" | "updatedAt">) => void;
  updateRequestStatus: (id: string, status: RequestStatus) => void;
  sendChatMessage: (roomNumber: string, guestName: string, message: string, isStaff: boolean) => void;
  markChatRead: (roomNumber: string) => void;
  addMenuItem: (item: Omit<MenuItem, "id">) => void;
  updateMenuItem: (id: string, updates: Partial<MenuItem>) => void;
  deleteMenuItem: (id: string) => void;
  addWifi: (wifi: Omit<WifiNetwork, "id">) => void;
  updateWifi: (id: string, updates: Partial<WifiNetwork>) => void;
  deleteWifi: (id: string) => void;
  login: (name: string) => void;
  logout: () => void;
  triggerTestPopup: () => void;
  getCountsByService: () => Record<ServiceType, number>;
  getStatusCounts: () => { new: number; in_progress: number; completed: number };
}

const AppContext = createContext<AppContextType | null>(null);

const INITIAL_REQUESTS: GuestRequest[] = [
  {
    id: "r1",
    roomNumber: "203",
    serviceType: "food",
    title: "Food Order",
    description: "2 Veg Biryani, 1 Water Bottle",
    status: "new",
    createdAt: new Date(Date.now() - 5 * 60000).toISOString(),
    updatedAt: new Date(Date.now() - 5 * 60000).toISOString(),
    priority: "normal",
  },
  {
    id: "r2",
    roomNumber: "305",
    serviceType: "food",
    title: "Food Order",
    description: "1 Paneer Pizza, 2 Coke",
    status: "in_progress",
    createdAt: new Date(Date.now() - 15 * 60000).toISOString(),
    updatedAt: new Date(Date.now() - 10 * 60000).toISOString(),
    priority: "normal",
  },
  {
    id: "r3",
    roomNumber: "410",
    serviceType: "food",
    title: "Food Order",
    description: "1 Masala Dosa, 1 Coffee",
    status: "new",
    createdAt: new Date(Date.now() - 2 * 60000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 60000).toISOString(),
    priority: "high",
  },
  {
    id: "r4",
    roomNumber: "305",
    serviceType: "cleaning",
    title: "Room Cleaning",
    description: "Full Room Cleaning",
    status: "new",
    createdAt: new Date(Date.now() - 8 * 60000).toISOString(),
    updatedAt: new Date(Date.now() - 8 * 60000).toISOString(),
    priority: "normal",
  },
  {
    id: "r5",
    roomNumber: "210",
    serviceType: "cleaning",
    title: "Room Cleaning",
    description: "Need Towels",
    status: "in_progress",
    createdAt: new Date(Date.now() - 20 * 60000).toISOString(),
    updatedAt: new Date(Date.now() - 15 * 60000).toISOString(),
    priority: "normal",
  },
  {
    id: "r6",
    roomNumber: "203",
    serviceType: "wifi",
    title: "WiFi Issue",
    description: "Slow Internet",
    status: "new",
    createdAt: new Date(Date.now() - 10 * 60000).toISOString(),
    updatedAt: new Date(Date.now() - 10 * 60000).toISOString(),
    priority: "normal",
  },
  {
    id: "r7",
    roomNumber: "305",
    serviceType: "wifi",
    title: "WiFi Issue",
    description: "No Internet Connection",
    status: "in_progress",
    createdAt: new Date(Date.now() - 25 * 60000).toISOString(),
    updatedAt: new Date(Date.now() - 20 * 60000).toISOString(),
    priority: "high",
  },
  {
    id: "r8",
    roomNumber: "210",
    serviceType: "maintenance",
    title: "AC Not Cooling",
    description: "Air conditioner not working properly",
    status: "new",
    createdAt: new Date(Date.now() - 12 * 60000).toISOString(),
    updatedAt: new Date(Date.now() - 12 * 60000).toISOString(),
    priority: "high",
  },
  {
    id: "r9",
    roomNumber: "305",
    serviceType: "maintenance",
    title: "TV Not Working",
    description: "Television has no signal",
    status: "in_progress",
    createdAt: new Date(Date.now() - 30 * 60000).toISOString(),
    updatedAt: new Date(Date.now() - 25 * 60000).toISOString(),
    priority: "normal",
  },
  {
    id: "r10",
    roomNumber: "203",
    serviceType: "transport",
    title: "Cab Required",
    description: "Airport pickup at 6 AM",
    status: "new",
    createdAt: new Date(Date.now() - 3 * 60000).toISOString(),
    updatedAt: new Date(Date.now() - 3 * 60000).toISOString(),
    priority: "urgent",
  },
  {
    id: "r11",
    roomNumber: "102",
    serviceType: "laundry",
    title: "Laundry",
    description: "5 Clothes",
    status: "new",
    createdAt: new Date(Date.now() - 7 * 60000).toISOString(),
    updatedAt: new Date(Date.now() - 7 * 60000).toISOString(),
    priority: "normal",
  },
  {
    id: "r12",
    roomNumber: "204",
    serviceType: "items",
    title: "Item Request",
    description: "Extra Pillow",
    status: "new",
    createdAt: new Date(Date.now() - 4 * 60000).toISOString(),
    updatedAt: new Date(Date.now() - 4 * 60000).toISOString(),
    priority: "normal",
  },
  {
    id: "r13",
    roomNumber: "101",
    serviceType: "reception",
    title: "Reception Request",
    description: "Early check-in request",
    status: "new",
    createdAt: new Date(Date.now() - 6 * 60000).toISOString(),
    updatedAt: new Date(Date.now() - 6 * 60000).toISOString(),
    priority: "normal",
  },
  {
    id: "r14",
    roomNumber: "308",
    serviceType: "booking",
    title: "Room Booking",
    description: "Extend stay by 1 Night",
    status: "new",
    createdAt: new Date(Date.now() - 11 * 60000).toISOString(),
    updatedAt: new Date(Date.now() - 11 * 60000).toISOString(),
    priority: "normal",
  },
  {
    id: "r15",
    roomNumber: "112",
    serviceType: "food",
    title: "Food Order",
    description: "Continental Breakfast",
    status: "completed",
    createdAt: new Date(Date.now() - 90 * 60000).toISOString(),
    updatedAt: new Date(Date.now() - 60 * 60000).toISOString(),
    priority: "normal",
  },
  {
    id: "r16",
    roomNumber: "201",
    serviceType: "cleaning",
    title: "Room Cleaning",
    description: "Bedsheet change",
    status: "completed",
    createdAt: new Date(Date.now() - 120 * 60000).toISOString(),
    updatedAt: new Date(Date.now() - 90 * 60000).toISOString(),
    priority: "normal",
  },
];

const INITIAL_CHAT: ChatMessage[] = [
  {
    id: "c1",
    roomNumber: "203",
    guestName: "John Smith",
    message: "Hello, I'd like to know what time breakfast is served?",
    timestamp: new Date(Date.now() - 10 * 60000).toISOString(),
    isRead: false,
    isStaff: false,
  },
  {
    id: "c2",
    roomNumber: "305",
    guestName: "Priya Sharma",
    message: "Can you send extra towels to my room?",
    timestamp: new Date(Date.now() - 25 * 60000).toISOString(),
    isRead: true,
    isStaff: false,
  },
  {
    id: "c3",
    roomNumber: "410",
    guestName: "Rajesh Kumar",
    message: "WiFi is not working in my room",
    timestamp: new Date(Date.now() - 5 * 60000).toISOString(),
    isRead: false,
    isStaff: false,
  },
];

const INITIAL_MENU: MenuItem[] = [
  { id: "m1", name: "Veg Biryani", category: "Main Course", price: 250, available: true, description: "Aromatic basmati rice with vegetables" },
  { id: "m2", name: "Chicken Biryani", category: "Main Course", price: 320, available: true, description: "Classic Hyderabadi chicken biryani" },
  { id: "m3", name: "Masala Dosa", category: "Breakfast", price: 120, available: true, description: "Crispy dosa with potato masala" },
  { id: "m4", name: "Paneer Pizza", category: "Fast Food", price: 280, available: true, description: "Fresh paneer with bell peppers" },
  { id: "m5", name: "Continental Breakfast", category: "Breakfast", price: 450, available: true, description: "Toast, eggs, juice, coffee" },
  { id: "m6", name: "Butter Chicken", category: "Main Course", price: 350, available: false, description: "Creamy tomato-based chicken curry" },
  { id: "m7", name: "Coffee", category: "Beverages", price: 80, available: true, description: "Freshly brewed coffee" },
  { id: "m8", name: "Water Bottle", category: "Beverages", price: 40, available: true, description: "1 liter mineral water" },
];

const INITIAL_WIFI: WifiNetwork[] = [
  { id: "w1", ssid: "Omana_Hotel", password: "hotel2024@", area: "All Areas", isActive: true },
  { id: "w2", ssid: "Omana_Restaurant", password: "rest#2024", area: "Restaurant", isActive: true },
  { id: "w3", ssid: "Omana_Lobby", password: "lobby@123", area: "Lobby & Reception", isActive: true },
];

const INITIAL_STAFF: StaffMember[] = [
  { id: "s1", name: "Arjun Patel", role: "Manager", department: "Operations", isActive: true },
  { id: "s2", name: "Meera Nair", role: "Receptionist", department: "Front Office", isActive: true },
  { id: "s3", name: "Ravi Kumar", role: "Chef", department: "Kitchen", isActive: true },
  { id: "s4", name: "Sunita Reddy", role: "Housekeeper", department: "Housekeeping", isActive: true },
  { id: "s5", name: "Vikram Singh", role: "Technician", department: "Maintenance", isActive: false },
];

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [requests, setRequests] = useState<GuestRequest[]>(INITIAL_REQUESTS);
  const [pendingPopup, setPendingPopup] = useState<GuestRequest | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(INITIAL_CHAT);
  const [menuItems, setMenuItems] = useState<MenuItem[]>(INITIAL_MENU);
  const [wifiNetworks, setWifiNetworks] = useState<WifiNetwork[]>(INITIAL_WIFI);
  const [staff] = useState<StaffMember[]>(INITIAL_STAFF);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [staffName, setStaffName] = useState("Staff");
  const popupTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const loadAuth = async () => {
      const stored = await AsyncStorage.getItem("omana_auth");
      if (stored) {
        const { name } = JSON.parse(stored);
        setStaffName(name);
        setIsLoggedIn(true);
      }
    };
    loadAuth();
  }, []);

  const notificationCount = requests.filter((r) => r.status === "new").length;

  const getStatusCounts = useCallback(() => {
    return {
      new: requests.filter((r) => r.status === "new").length,
      in_progress: requests.filter((r) => r.status === "in_progress").length,
      completed: requests.filter((r) => r.status === "completed").length,
    };
  }, [requests]);

  const getCountsByService = useCallback(() => {
    const counts: Record<ServiceType, number> = {
      food: 0,
      cleaning: 0,
      wifi: 0,
      maintenance: 0,
      transport: 0,
      booking: 0,
      laundry: 0,
      items: 0,
      reception: 0,
    };
    requests.filter((r) => r.status !== "completed").forEach((r) => {
      counts[r.serviceType] = (counts[r.serviceType] || 0) + 1;
    });
    return counts;
  }, [requests]);

  const acceptRequest = useCallback((id: string) => {
    setRequests((prev) =>
      prev.map((r) =>
        r.id === id
          ? { ...r, status: "in_progress" as RequestStatus, updatedAt: new Date().toISOString() }
          : r
      )
    );
    setPendingPopup(null);
  }, []);

  const declineRequest = useCallback((id: string) => {
    setRequests((prev) =>
      prev.map((r) =>
        r.id === id
          ? { ...r, status: "completed" as RequestStatus, updatedAt: new Date().toISOString() }
          : r
      )
    );
    setPendingPopup(null);
  }, []);

  const completeRequest = useCallback((id: string) => {
    setRequests((prev) =>
      prev.map((r) =>
        r.id === id
          ? { ...r, status: "completed" as RequestStatus, updatedAt: new Date().toISOString() }
          : r
      )
    );
  }, []);

  const dismissPopup = useCallback(() => {
    setPendingPopup(null);
  }, []);

  const addRequest = useCallback((req: Omit<GuestRequest, "id" | "createdAt" | "updatedAt">) => {
    const newReq: GuestRequest = {
      ...req,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setRequests((prev) => [newReq, ...prev]);
    setPendingPopup(newReq);
  }, []);

  const updateRequestStatus = useCallback((id: string, status: RequestStatus) => {
    setRequests((prev) =>
      prev.map((r) =>
        r.id === id ? { ...r, status, updatedAt: new Date().toISOString() } : r
      )
    );
  }, []);

  const triggerTestPopup = useCallback(() => {
    const testReq: GuestRequest = {
      id: Date.now().toString(),
      roomNumber: `${Math.floor(Math.random() * 400) + 100}`,
      serviceType: "food",
      title: "Food Order",
      description: "2 Veg Biryani, 1 Water Bottle",
      status: "new",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      priority: "normal",
    };
    setRequests((prev) => [testReq, ...prev]);
    setPendingPopup(testReq);
  }, []);

  const sendChatMessage = useCallback(
    (roomNumber: string, guestName: string, message: string, isStaff: boolean) => {
      const msg: ChatMessage = {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        roomNumber,
        guestName,
        message,
        timestamp: new Date().toISOString(),
        isRead: true,
        isStaff,
      };
      setChatMessages((prev) => [...prev, msg]);
    },
    []
  );

  const markChatRead = useCallback((roomNumber: string) => {
    setChatMessages((prev) =>
      prev.map((m) => (m.roomNumber === roomNumber ? { ...m, isRead: true } : m))
    );
  }, []);

  const addMenuItem = useCallback((item: Omit<MenuItem, "id">) => {
    setMenuItems((prev) => [
      ...prev,
      { ...item, id: Date.now().toString() + Math.random().toString(36).substr(2, 9) },
    ]);
  }, []);

  const updateMenuItem = useCallback((id: string, updates: Partial<MenuItem>) => {
    setMenuItems((prev) => prev.map((m) => (m.id === id ? { ...m, ...updates } : m)));
  }, []);

  const deleteMenuItem = useCallback((id: string) => {
    setMenuItems((prev) => prev.filter((m) => m.id !== id));
  }, []);

  const addWifi = useCallback((wifi: Omit<WifiNetwork, "id">) => {
    setWifiNetworks((prev) => [
      ...prev,
      { ...wifi, id: Date.now().toString() + Math.random().toString(36).substr(2, 9) },
    ]);
  }, []);

  const updateWifi = useCallback((id: string, updates: Partial<WifiNetwork>) => {
    setWifiNetworks((prev) => prev.map((w) => (w.id === id ? { ...w, ...updates } : w)));
  }, []);

  const deleteWifi = useCallback((id: string) => {
    setWifiNetworks((prev) => prev.filter((w) => w.id !== id));
  }, []);

  const login = useCallback(async (name: string) => {
    await AsyncStorage.setItem("omana_auth", JSON.stringify({ name }));
    setStaffName(name);
    setIsLoggedIn(true);
  }, []);

  const logout = useCallback(async () => {
    await AsyncStorage.removeItem("omana_auth");
    setIsLoggedIn(false);
    setStaffName("Staff");
  }, []);

  return (
    <AppContext.Provider
      value={{
        requests,
        pendingPopup,
        chatMessages,
        menuItems,
        wifiNetworks,
        staff,
        isLoggedIn,
        staffName,
        notificationCount,
        acceptRequest,
        declineRequest,
        completeRequest,
        dismissPopup,
        addRequest,
        updateRequestStatus,
        sendChatMessage,
        markChatRead,
        addMenuItem,
        updateMenuItem,
        deleteMenuItem,
        addWifi,
        updateWifi,
        deleteWifi,
        login,
        logout,
        triggerTestPopup,
        getCountsByService,
        getStatusCounts,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
