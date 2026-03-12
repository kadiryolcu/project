#!/bin/bash

# Keycloak Setup Script - Otomatik realm ve kullanıcı oluşturma
# Kurumsal uygulama için Keycloak konfigürasyonu

set -e

# Renkli çıktı için
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}Keycloak Setup Script Starting...${NC}"

# Keycloak servisinin hazır olmasını bekle
echo -e "${YELLOW}Waiting for Keycloak to be ready...${NC}"
until curl -f http://localhost:8080/health/ready >/dev/null 2>&1; do
    echo -e "${YELLOW}Keycloak is not ready yet. Waiting...${NC}"
    sleep 5
done

echo -e "${GREEN}Keycloak is ready!${NC}"

# Access token al
echo -e "${YELLOW}Getting admin access token...${NC}"
ADMIN_TOKEN=$(curl -s -X POST "http://localhost:8080/realms/master/protocol/openid-connect/token" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "username=admin&password=admin123&grant_type=password&client_id=admin-cli" | jq -r '.access_token')

if [ -z "$ADMIN_TOKEN" ]; then
    echo -e "${RED}Failed to get admin token${NC}"
    exit 1
fi

echo -e "${GREEN}Admin token received${NC}"

# Realm'i import et
echo -e "${YELLOW}Importing corporate-app realm...${NC}"
curl -X POST "http://localhost:8080/admin/realms" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d @/opt/keycloak/data/import/import-realm.json

if [ $? -eq 0 ]; then
    echo -e "${GREEN}Realm imported successfully!${NC}"
else
    echo -e "${RED}Failed to import realm${NC}"
    exit 1
fi

# Realm bilgilerini kontrol et
echo -e "${YELLOW}Verifying realm creation...${NC}"
sleep 10

REALM_INFO=$(curl -s -X GET "http://localhost:8080/admin/realms/corporate-app" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json")

if echo "$REALM_INFO" | jq -r '.realm' | grep -q "corporate-app"; then
    echo -e "${GREEN}Realm 'corporate-app' created successfully!${NC}"
else
    echo -e "${RED}Realm creation failed${NC}"
    exit 1
fi

# Client bilgilerini kontrol et
echo -e "${YELLOW}Verifying backend client...${NC}"
CLIENT_INFO=$(curl -s -X GET "http://localhost:8080/admin/realms/corporate-app/clients/corporate-app-backend" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json")

if echo "$CLIENT_INFO" | jq -r '.clientId' | grep -q "corporate-app-backend"; then
    echo -e "${GREEN}Backend client created successfully!${NC}"
else
    echo -e "${RED}Backend client creation failed${NC}"
    exit 1
fi

# Test kullanıcılarını kontrol et
echo -e "${YELLOW}Verifying test users...${NC}"
USERS=("admin@corporate.com" "manager@corporate.com" "user@corporate.com")

for user in "${USERS[@]}"; do
    USER_INFO=$(curl -s -X GET "http://localhost:8080/admin/realms/corporate-app/users?username=$user" \
      -H "Authorization: Bearer $ADMIN_TOKEN" \
      -H "Content-Type: application/json")
    
    if echo "$USER_INFO" | jq -r '.[0].username' | grep -q "$user"; then
        echo -e "${GREEN}User '$user' created successfully!${NC}"
    else
        echo -e "${RED}User '$user' creation failed${NC}"
    fi
done

echo -e "${GREEN}Keycloak setup completed successfully!${NC}"
echo -e "${YELLOW}Keycloak Admin Console: http://localhost:8080/admin${NC}"
echo -e "${YELLOW}Realm: corporate-app${NC}"
echo -e "${YELLOW}Test Users:${NC}"
echo -e "  Admin: admin@corporate.com / Admin123!"
echo -e "  Manager: manager@corporate.com / Manager123!"
echo -e "  User: user@corporate.com / User123!"
