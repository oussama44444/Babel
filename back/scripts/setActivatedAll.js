#!/usr/bin/env node
/*
  setActivatedAll.js

  Usage (from project `back` folder):
    node scripts\setActivatedAll.js

  This script uses the project's existing DB connector and Book model.
  It will by default set `activated: true` on all Book documents.
  There's an option to only add the field when it's missing (commented below).
*/

const path = require('path');

// Adjust require paths relative to this file in back/scripts
const connect = require('../config/connect');
const Book = require('../models/book');

async function main() {
  try {
    console.log('Connecting to database...');
    // If your project exposes a connectToDatabase function
    if (connect && typeof connect.connectToDatabase === 'function') {
      await connect.connectToDatabase();
    } else if (connect && typeof connect === 'function') {
      // fallback if connect module exports the function directly
      await connect();
    } else {
      console.warn('connectToDatabase not found exactly — relying on mongoose default connection if any.');
    }

    // Count total books
    const totalBefore = await Book.countDocuments({}).exec();
    const activatedBefore = await Book.countDocuments({ activated: true }).exec();
    console.log(`Total books: ${totalBefore}, already activated: ${activatedBefore}`);

    // Option A: set activated=true on ALL books
    const res = await Book.updateMany({}, { $set: { activated: true } }).exec();
    console.log('UpdateAll result:', res);

    // Option B (safer): only set when field missing
    // const res = await Book.updateMany({ activated: { $exists: false } }, { $set: { activated: true } }).exec();
    // console.log('Update missing-only result:', res);

    const activatedAfter = await Book.countDocuments({ activated: true }).exec();
    console.log(`Activated count after: ${activatedAfter}`);

    // Close mongoose connection if present
    try {
      const mongoose = require('mongoose');
      await mongoose.disconnect();
    } catch (err) {
      // ignore
    }

    console.log('Done.');
    process.exit(0);
  } catch (error) {
    console.error('Error running setActivatedAll:', error);
    process.exit(1);
  }
}

main();
