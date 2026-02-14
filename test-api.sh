#!/bin/bash

# FinEdge API Test Script
# This script tests all major API endpoints

echo "================================="
echo "FinEdge API Test Suite"
echo "================================="
echo ""

BASE_URL="http://localhost:3000"
TOKEN=""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Test counter
TESTS_PASSED=0
TESTS_FAILED=0

# Function to test endpoint
test_endpoint() {
    local name=$1
    local method=$2
    local endpoint=$3
    local data=$4
    local auth=$5
    
    echo -n "Testing: $name... "
    
    if [ "$auth" = "true" ]; then
        if [ -z "$data" ]; then
            response=$(curl -s -w "\n%{http_code}" -X $method "$BASE_URL$endpoint" \
                -H "Authorization: Bearer $TOKEN")
        else
            response=$(curl -s -w "\n%{http_code}" -X $method "$BASE_URL$endpoint" \
                -H "Content-Type: application/json" \
                -H "Authorization: Bearer $TOKEN" \
                -d "$data")
        fi
    else
        if [ -z "$data" ]; then
            response=$(curl -s -w "\n%{http_code}" -X $method "$BASE_URL$endpoint")
        else
            response=$(curl -s -w "\n%{http_code}" -X $method "$BASE_URL$endpoint" \
                -H "Content-Type: application/json" \
                -d "$data")
        fi
    fi
    
    http_code=$(echo "$response" | tail -n1)
    body=$(echo "$response" | head -n-1)
    
    if [[ $http_code -ge 200 && $http_code -lt 300 ]]; then
        echo -e "${GREEN}✓ PASSED${NC} (HTTP $http_code)"
        TESTS_PASSED=$((TESTS_PASSED + 1))
        echo "$body"
    else
        echo -e "${RED}✗ FAILED${NC} (HTTP $http_code)"
        TESTS_FAILED=$((TESTS_FAILED + 1))
        echo "$body"
    fi
    echo ""
}

echo "Step 1: Testing Health Check"
echo "-----------------------------"
test_endpoint "Health Check" "GET" "/health" "" "false"

echo "Step 2: Testing User Registration"
echo "----------------------------------"
register_data='{
  "name": "Test User",
  "email": "test@finedge.com",
  "password": "test123456",
  "budget": 5000,
  "savingsTarget": 1000
}'
response=$(curl -s -X POST "$BASE_URL/api/users/register" \
    -H "Content-Type: application/json" \
    -d "$register_data")

echo "$response"

# Extract token
TOKEN=$(echo "$response" | grep -o '"token":"[^"]*' | cut -d'"' -f4)

if [ -z "$TOKEN" ]; then
    echo -e "${RED}Failed to get token from registration. Trying login...${NC}"
    
    login_data='{"email":"test@finedge.com","password":"test123456"}'
    response=$(curl -s -X POST "$BASE_URL/api/users/login" \
        -H "Content-Type: application/json" \
        -d "$login_data")
    
    TOKEN=$(echo "$response" | grep -o '"token":"[^"]*' | cut -d'"' -f4)
fi

if [ -z "$TOKEN" ]; then
    echo -e "${RED}Could not obtain token. Exiting...${NC}"
    exit 1
fi

echo -e "${GREEN}Token obtained successfully${NC}"
echo ""

echo "Step 3: Testing User Endpoints"
echo "-------------------------------"
test_endpoint "Get Profile" "GET" "/api/users/profile" "" "true"

update_data='{"name":"Updated Test User","budget":6000}'
test_endpoint "Update Profile" "PATCH" "/api/users/profile" "$update_data" "true"

echo "Step 4: Testing Transaction Endpoints"
echo "--------------------------------------"

# Create income transaction
income_data='{
  "type": "income",
  "category": "salary",
  "amount": 5000,
  "description": "Monthly salary"
}'
response=$(curl -s -X POST "$BASE_URL/api/transactions" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $TOKEN" \
    -d "$income_data")
echo "Create Income Transaction:"
echo "$response"
TRANSACTION_ID=$(echo "$response" | grep -o '"id":"[^"]*' | head -1 | cut -d'"' -f4)
echo ""

# Create expense transactions
expense_data='{
  "type": "expense",
  "category": "food",
  "amount": 300,
  "description": "Groceries shopping"
}'
test_endpoint "Create Expense (Food)" "POST" "/api/transactions" "$expense_data" "true"

expense_data2='{
  "type": "expense",
  "category": "transport",
  "amount": 100,
  "description": "Gas and maintenance"
}'
test_endpoint "Create Expense (Transport)" "POST" "/api/transactions" "$expense_data2" "true"

expense_data3='{
  "type": "expense",
  "category": "entertainment",
  "amount": 80,
  "description": "Movie and dinner"
}'
test_endpoint "Create Expense (Entertainment)" "POST" "/api/transactions" "$expense_data3" "true"

test_endpoint "Get All Transactions" "GET" "/api/transactions" "" "true"

if [ ! -z "$TRANSACTION_ID" ]; then
    test_endpoint "Get Transaction by ID" "GET" "/api/transactions/$TRANSACTION_ID" "" "true"
    
    update_trans_data='{"amount":5500,"description":"Updated salary"}'
    test_endpoint "Update Transaction" "PATCH" "/api/transactions/$TRANSACTION_ID" "$update_trans_data" "true"
fi

echo "Step 5: Testing Analytics Endpoints"
echo "------------------------------------"
test_endpoint "Get Summary (with cache)" "GET" "/api/analytics/summary" "" "true"
test_endpoint "Get Categories" "GET" "/api/analytics/categories" "" "true"
test_endpoint "Get Monthly Trends" "GET" "/api/analytics/trends?months=6" "" "true"
test_endpoint "Get Top Categories" "GET" "/api/analytics/top-categories?type=expense&limit=5" "" "true"
test_endpoint "Get Spending Pattern" "GET" "/api/analytics/spending-pattern" "" "true"
test_endpoint "Get Budget Status" "GET" "/api/analytics/budget-status" "" "true"
test_endpoint "Get Forecast" "GET" "/api/analytics/forecast?months=3" "" "true"

echo "Step 6: Testing AI Features"
echo "----------------------------"
test_endpoint "Get Savings Tips" "GET" "/api/analytics/ai/savings-tips" "" "true"
test_endpoint "Get Budget Suggestion" "GET" "/api/analytics/ai/suggest-budget" "" "true"
test_endpoint "Detect Anomalies" "GET" "/api/analytics/ai/anomalies" "" "true"

categorize_data='{"description":"Pizza delivery from restaurant"}'
test_endpoint "Auto Categorize" "POST" "/api/analytics/ai/categorize" "$categorize_data" "true"

echo "================================="
echo "Test Summary"
echo "================================="
echo -e "Tests Passed: ${GREEN}$TESTS_PASSED${NC}"
echo -e "Tests Failed: ${RED}$TESTS_FAILED${NC}"
echo "================================="

if [ $TESTS_FAILED -eq 0 ]; then
    echo -e "${GREEN}All tests passed! 🎉${NC}"
    exit 0
else
    echo -e "${YELLOW}Some tests failed. Check the output above.${NC}"
    exit 1
fi
