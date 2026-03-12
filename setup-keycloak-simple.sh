#!/bin/bash

# Keycloak kurulum script'i
echo "🔑 Keycloak kurulumu başlıyor..."

# Admin credentials ile login ol
docker exec -it corporateapp-keycloak /opt/keycloak/bin/kcadm.sh config credentials --server http://localhost:8080 --realm master --user admin --password admin123

# Corporate-app realm'ini oluştur
echo "🏢 Corporate-app realm oluşturuluyor..."
docker exec -it corporateapp-keycloak /opt/keycloak/bin/kcadm.sh create realms -r master -s corporate-app --enabled=true

echo "✅ Keycloak kurulumu tamamlandı!"
echo ""
echo "🌐 Keycloak Admin Panel: http://localhost:8080/admin"
echo "🔑 Kullanıcı Adı: admin"
echo "🔐 Şifre: admin123"
echo ""
echo "👤 Test kullanıcı oluşturuluyor..."
docker exec -it corporateapp-keycloak /opt/keycloak/bin/kcadm.sh create users -r corporate-app -u admin -p admin123 -c "username=testuser,password=test123,firstName=Test,lastName=User,email=test@example.com"

echo "✅ Kurulum tamamlandı!"
echo ""
echo "🌐 Test Kullanıcı Bilgileri:"
echo "   Kullanıcı Adı: testuser"
echo "   Şifre: test123"
echo "   E-posta: test@example.com"
