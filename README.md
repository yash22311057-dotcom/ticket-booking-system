# Real-Time Ticket Booking System

A production-grade, full-stack ticket booking platform built to handle high-concurrency seat reservations, real-time status broadcasting, and automated waitlist management.

## Setup Guide

1. Start Infrastructure: `docker-compose up -d`
2. Backend: `cd backend && npm install && npx prisma db push && npm start`
3. Frontend: `cd frontend && npm install && npm start`