# Script de Implantação - Sistema de Lembretes

echo "Iniciando processo de implantação..."

# 1. Atualiza o código fonte do repositório (útil se estiver rodando direto no servidor)
echo "Puxando as últimas alterações da branch main..."
git pull origin main

# 2. Derruba os containers antigos garantindo que não haverá conflito de portas
echo "Parando a versão anterior do sistema..."
docker-compose down

# 3. Reconstrói as imagens com o código novo (Empacotamento)
echo "Construindo novas imagens Docker..."
docker-compose build --no-cache

# 4. Sobe a nova versão em segundo plano (Detached)
echo "Subindo os containers..."
docker-compose up -d

echo "Implantação concluída com sucesso! Sistema operando."
docker ps