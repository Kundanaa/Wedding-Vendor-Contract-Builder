// Simple authentication service for the wedding vendor app
export interface User {
  id: string;
  email: string;
  vendorType: 'photographer' | 'caterer' | 'florist';
  name: string;
}

export interface Contract {
  id: string;
  clientName: string;
  eventDate: string;
  eventVenue: string;
  servicePackage: string;
  amount: number;
  content: string;
  status: 'draft' | 'signed';
  signature?: string;
  signatureType?: 'drawn' | 'typed';
  createdAt: string;
  updatedAt: string;
  vendorId: string;
}

// Test vendor accounts
const TEST_USERS: User[] = [
  {
    id: '1',
    email: 'photographer@test.com',
    vendorType: 'photographer',
    name: 'Sarah Johnson Photography'
  },
  {
    id: '2',
    email: 'caterer@test.com',
    vendorType: 'caterer',
    name: 'Elegant Eats Catering'
  },
  {
    id: '3',
    email: 'florist@test.com',
    vendorType: 'florist',
    name: 'Bloom & Blossom Florals'
  }
];

const STORAGE_KEYS = {
  USER: 'wedding_vendor_user',
  CONTRACTS: 'wedding_vendor_contracts'
};

export class AuthService {
  static login(email: string, password: string): User | null {
    if (password !== 'password123') {
      return null;
    }
    
    const user = TEST_USERS.find(u => u.email === email);
    if (user) {
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
      return user;
    }
    return null;
  }

  static logout(): void {
    localStorage.removeItem(STORAGE_KEYS.USER);
  }

  static getCurrentUser(): User | null {
    const userData = localStorage.getItem(STORAGE_KEYS.USER);
    return userData ? JSON.parse(userData) : null;
  }

  static isAuthenticated(): boolean {
    return this.getCurrentUser() !== null;
  }
}

export class ContractService {
  static getContracts(vendorId: string): Contract[] {
    const contracts = localStorage.getItem(STORAGE_KEYS.CONTRACTS);
    const allContracts: Contract[] = contracts ? JSON.parse(contracts) : [];
    return allContracts.filter(c => c.vendorId === vendorId);
  }

  static saveContract(contract: Omit<Contract, 'id' | 'createdAt' | 'updatedAt'>): Contract {
    const contracts = localStorage.getItem(STORAGE_KEYS.CONTRACTS);
    const allContracts: Contract[] = contracts ? JSON.parse(contracts) : [];
    
    const newContract: Contract = {
      ...contract,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    allContracts.push(newContract);
    localStorage.setItem(STORAGE_KEYS.CONTRACTS, JSON.stringify(allContracts));
    return newContract;
  }

  static updateContract(id: string, updates: Partial<Contract>): Contract | null {
    const contracts = localStorage.getItem(STORAGE_KEYS.CONTRACTS);
    const allContracts: Contract[] = contracts ? JSON.parse(contracts) : [];
    
    const index = allContracts.findIndex(c => c.id === id);
    if (index === -1) return null;
    
    allContracts[index] = {
      ...allContracts[index],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    
    localStorage.setItem(STORAGE_KEYS.CONTRACTS, JSON.stringify(allContracts));
    return allContracts[index];
  }

  static getContractTemplate(vendorType: string): string {
    const templates = {
      photographer: `PHOTOGRAPHY SERVICES AGREEMENT

This Photography Services Agreement ("Agreement") is entered into between [CLIENT_NAME] ("Client") and [VENDOR_NAME] ("Photographer").

EVENT DETAILS:
- Event Date: [EVENT_DATE]
- Event Venue: [EVENT_VENUE]
- Service Package: [SERVICE_PACKAGE]
- Total Investment: $[AMOUNT]

SERVICES PROVIDED:
The Photographer agrees to provide professional photography services for the above-mentioned event, including:
- Pre-event consultation
- Full day coverage (up to 8 hours)
- Professional editing and color correction
- Online gallery delivery within 30 days
- High-resolution digital images

PAYMENT TERMS:
- 50% deposit required to secure date
- Remaining balance due 7 days before event
- Late payments subject to 1.5% monthly fee

CANCELLATION POLICY:
Deposits are non-refundable. Cancellations made 30+ days before event will receive 50% refund of additional payments made.`,

      caterer: `CATERING SERVICES AGREEMENT

This Catering Agreement is entered into between [CLIENT_NAME] ("Client") and [VENDOR_NAME] ("Caterer").

EVENT DETAILS:
- Event Date: [EVENT_DATE]
- Event Venue: [EVENT_VENUE]
- Service Package: [SERVICE_PACKAGE]
- Total Investment: $[AMOUNT]

CATERING SERVICES:
The Caterer will provide the following services:
- Menu planning and consultation
- Food preparation and service
- Professional service staff
- Setup and breakdown
- Linens, china, and glassware (if specified)

GUEST COUNT & MENU:
Final guest count and menu selections must be confirmed 7 days prior to event. Changes after this date may incur additional charges.

PAYMENT TERMS:
- 25% deposit to secure date
- 50% due 30 days before event
- Final 25% due day of event`,

      florist: `FLORAL DESIGN AGREEMENT

This Floral Services Agreement is entered into between [CLIENT_NAME] ("Client") and [VENDOR_NAME] ("Florist").

EVENT DETAILS:
- Event Date: [EVENT_DATE]
- Event Venue: [EVENT_VENUE]
- Service Package: [SERVICE_PACKAGE]
- Total Investment: $[AMOUNT]

FLORAL SERVICES:
The Florist will provide the following services:
- Design consultation
- Fresh floral arrangements as specified
- Delivery and setup at venue
- Breakdown and removal (if applicable)

FLORAL SELECTIONS:
All floral selections are subject to seasonal availability. Suitable substitutions will be made if necessary while maintaining the overall design aesthetic.

DELIVERY & SETUP:
Delivery and setup will occur on the morning of the event. Access to venue required 2-3 hours before ceremony time.

PAYMENT TERMS:
- 30% deposit to secure date
- 70% balance due 7 days before event`
    };

    return templates[vendorType as keyof typeof templates] || templates.photographer;
  }
}

export class AIService {
  static async generateContractContent(vendorType: string, clientName: string, eventDate: string, venue: string, servicePackage: string, amount: number): Promise<string> {
    // Mock AI response - in real app, this would call OpenAI API
    await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate API delay
    
    const template = ContractService.getContractTemplate(vendorType);
    
    return template
      .replace(/\[CLIENT_NAME\]/g, clientName)
      .replace(/\[VENDOR_NAME\]/g, AuthService.getCurrentUser()?.name || 'Vendor Name')
      .replace(/\[EVENT_DATE\]/g, eventDate)
      .replace(/\[EVENT_VENUE\]/g, venue)
      .replace(/\[SERVICE_PACKAGE\]/g, servicePackage)
      .replace(/\[AMOUNT\]/g, amount.toString());
  }

  static async enhanceContract(currentContent: string, enhancement: string): Promise<string> {
    // Mock AI enhancement
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const enhancements = {
      'add liability clause': '\n\nLIABILITY:\nThe Vendor maintains professional liability insurance. Liability is limited to the total contract value.',
      'add force majeure': '\n\nFORCE MAJEURE:\nNeither party shall be liable for any failure to perform due to unforeseen circumstances beyond their control.',
      'add intellectual property': '\n\nINTELLECTUAL PROPERTY:\nThe Vendor retains copyright to all creative work. Client receives usage rights as specified herein.'
    };
    
    const enhancementText = enhancements[enhancement.toLowerCase() as keyof typeof enhancements] || 
      `\n\nADDITIONAL TERMS:\n${enhancement}`;
    
    return currentContent + enhancementText;
  }
}