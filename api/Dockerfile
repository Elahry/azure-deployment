# Azure Functions runtime image for Node.js
# This runs your Functions app inside a container suitable for Kubernetes.
FROM mcr.microsoft.com/azure-functions/node:4-node18

ENV AzureWebJobsScriptRoot=/home/site/wwwroot     AzureFunctionsJobHost__Logging__Console__IsEnabled=true

# Install dependencies and build TypeScript
COPY package.json /home/site/wwwroot/package.json
COPY tsconfig.json /home/site/wwwroot/tsconfig.json
COPY src /home/site/wwwroot/src
COPY host.json /home/site/wwwroot/host.json

WORKDIR /home/site/wwwroot
RUN npm install && npm run build

# Expose Functions port
EXPOSE 80
