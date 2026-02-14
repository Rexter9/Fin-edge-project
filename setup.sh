#!/bin/bash

# FinEdge API Setup Script

echo "================================="
echo "FinEdge API Setup"
echo "================================="
echo ""

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${YELLOW}Step 1: Installing dependencies...${NC}"
npm install

if [ $? -ne 0 ]; then
    echo "Failed to install dependencies"
    exit 1
fi

echo -e "${GREEN}✓ Dependencies installed${NC}"
echo ""

echo -e "${YELLOW}Step 2: Setting up environment...${NC}"

if [ ! -f .env ]; then
    echo "Creating .env file..."
    cat > .env << EOF
PORT=3000
NODE_ENV=development
JWT_SECRET=$(openssl rand -hex 32 2>/dev/null || echo "finedge_secret_key_$(date +%s)")
JWT_EXPIRES_IN=7d
RATE_LIMIT_WINDOW=15
RATE_LIMIT_MAX=100
CACHE_TTL=300
EOF
    echo -e "${GREEN}✓ .env file created${NC}"
else
    echo -e "${GREEN}✓ .env file already exists${NC}"
fi

echo ""

echo -e "${YELLOW}Step 3: Creating data directory...${NC}"
mkdir -p src/data
echo '[]' > src/data/users.json
echo '[]' > src/data/transactions.json
echo -e "${GREEN}✓ Data directory created${NC}"
echo ""

echo "================================="
echo -e "${GREEN}Setup Complete!${NC}"
echo "================================="
echo ""
echo "To start the server, run:"
echo "  npm start"
echo ""
echo "For development with auto-reload:"
echo "  npm run dev"
echo ""
echo "To test the API:"
echo "  ./test-api.sh"
echo ""
echo "For quick start guide, see:"
echo "  QUICKSTART.md"
echo ""
echo "================================="
