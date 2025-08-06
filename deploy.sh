#!/bin/bash

echo "🚀 Deploying Housing Manager to AWS Amplify..."

# Install AWS CLI if not present
if ! command -v aws &> /dev/null; then
    echo "Installing AWS CLI..."
    curl "https://awscli.amazonaws.com/AWSCLIV2.pkg" -o "AWSCLIV2.pkg"
    sudo installer -pkg AWSCLIV2.pkg -target /
fi

# Install Amplify CLI
if ! command -v amplify &> /dev/null; then
    echo "Installing Amplify CLI..."
    npm install -g @aws-amplify/cli
fi

# Initialize Amplify project
echo "Initializing Amplify project..."
amplify init --yes

# Add hosting
echo "Adding hosting..."
amplify add hosting

# Deploy
echo "Deploying to AWS..."
amplify publish --yes

echo "✅ Deployment complete!"
echo "Your app will be available at the URL shown above."