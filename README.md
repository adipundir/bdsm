# BDSM - Blockchain Debt Settlement Mechanism

**A gasless protocol built on Mantle blockchain that revolutionizes group expense management.**

## 🎯 What is BDSM?

BDSM (Blockchain Debt Settlement Mechanism) is a gasless protocol that simplifies group expense management. Users can create expense groups, chat in real-time, and settle debts without any gas fees thanks to smart wallet technology and paymaster integration built on the Mantle blockchain.

## ✨ Key Features

### 🚀 **Gasless Transactions**
- Zero gas fees for all transactions
- Powered by Privy smart wallets and paymaster technology
- Built on Mantle blockchain for fast, cheap operations

### 👥 **Group Expense Management**
- Create expense groups with friends
- Real-time chat functionality
- Add shared expenses (dinner, Uber rides, etc.)
- Automatic expense splitting among participants

### 🎲 **Sabotage Mechanism** 
- **The Twist**: If more than 67% of participants vote to sabotage any expense split, the system randomly selects one person to pay the entire amount
- Adds a fun, unpredictable element to group dynamics
- Democratic voting system with real-time updates

### 🔐 **Simple Onboarding**
- Just enter your name and pick an emoji
- Instantly connected with a Privy smart wallet
- No complex wallet setup or seed phrases

### 💰 **Instant Settlement**
- Payments happen instantly through gasless infrastructure
- Debts are automatically updated in real-time
- Everything is transparent and verifiable

## 🛠 Tech Stack

- **Frontend**: Next.js 14, React, Tailwind CSS
- **Backend**: Next.js Server Actions, PostgreSQL, Drizzle ORM
- **Blockchain**: Mantle Sepolia Testnet
- **Wallet**: Privy (Smart Wallets + Embedded Wallets)
- **Payments**: Gasless transactions via Paymaster
- **Real-time**: Database-driven real-time updates

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- PostgreSQL database
- Privy account and API keys

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd bdsm
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   ```
   
   Fill in your environment variables:
   ```env
   # Database
   DATABASE_URL="postgresql://..."
   
   # Privy
   NEXT_PUBLIC_PRIVY_APP_ID="your-privy-app-id"
   PRIVY_APP_SECRET="your-privy-app-secret"
   
   # Other required variables...
   ```

4. **Set up the database**
   ```bash
   npm run db:push
   ```

5. **Run the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🎮 How to Use

1. **Connect**: Enter your name and pick an emoji to get started
2. **Create**: Create a new expense group or join existing ones
3. **Chat**: Use the real-time chat to coordinate with friends
4. **Add Expenses**: Add shared expenses and split them automatically
5. **Sabotage** (Optional): Vote to sabotage splits for fun chaos
6. **Settle**: Pay your debts instantly with gasless transactions

## 🏗 Project Structure

```
bdsm/
├── app/                    # Next.js app directory
│   ├── api/               # API routes (deprecated - using Server Actions)
│   ├── app/               # Main app pages
│   └── globals.css        # Global styles
├── components/            # React components
│   ├── ui/               # Reusable UI components
│   └── ...               # Feature-specific components
├── lib/                   # Utilities and configurations
│   ├── actions/          # Next.js Server Actions
│   ├── db/               # Database schema and services
│   └── ...               # Other utilities
├── hooks/                 # Custom React hooks
└── public/               # Static assets
```

## 🔧 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run db:push` - Push database schema changes
- `npm run db:studio` - Open Drizzle Studio

## 🌟 Demo

BDSM transforms group expenses from a hassle into a fun, transparent, and frictionless experience. Whether you're splitting dinner bills, sharing Uber rides, or managing group trips, BDSM makes it easy and entertaining with its unique sabotage mechanism.

**Perfect for**: Friend groups, roommates, travel companions, team lunches, and anyone who wants to make expense splitting more engaging.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License.

---

**Built with ❤️ by Aditya Pundir**

*Making group expenses fun, frictionless, and completely transparent in the Web3 era.*