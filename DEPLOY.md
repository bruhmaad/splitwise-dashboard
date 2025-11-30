# Deploying Splitwise+ Dashboard

This guide will help you deploy your own instance of the Splitwise+ Dashboard for free using Vercel.

## Prerequisites

- A [GitHub](https://github.com) account.
- A [Vercel](https://vercel.com) account (you can sign up with GitHub).
- Your Splitwise API Keys (Consumer Key & Secret).

## Step 1: Push to GitHub

1.  Create a new repository on GitHub (e.g., `my-splitwise-dashboard`).
2.  Push this code to your new repository.

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/my-splitwise-dashboard.git
git push -u origin main
```

## Step 2: Deploy on Vercel

1.  Go to your [Vercel Dashboard](https://vercel.com/dashboard).
2.  Click **"Add New..."** -> **"Project"**.
3.  Import your `my-splitwise-dashboard` repository.
4.  In the **"Configure Project"** screen:
    - **Framework Preset**: Next.js (should be auto-detected).
    - **Root Directory**: `./` (default).
    - **Environment Variables**: You don't strictly need any because the app uses the "Bring Your Own Key" model!
5.  Click **"Deploy"**.

## Step 3: Using Your App

1.  Once deployed, Vercel will give you a URL (e.g., `https://my-splitwise-dashboard.vercel.app`).
2.  Open that URL in your browser.
3.  You will see the Login Page.
4.  Enter your **Splitwise Consumer Key** and **Consumer Secret**.
    - If you don't have them, click the "Get Keys" button on the login page.
5.  Click **"Connect Dashboard"**.

## Rate Limiting Note

The Splitwise API has rate limits. If you see an error or empty data, you might have hit the limit.
- The app has built-in delays to be gentle.
- If you get blocked (Error 1015), wait 10-15 minutes and try again.

## Sharing with Friends

You can send your Vercel URL to your friends!
- They will see the login page.
- They can enter **their own** Splitwise keys.
- Their data is stored securely in their own browser cookies. You cannot see their data, and they cannot see yours.
