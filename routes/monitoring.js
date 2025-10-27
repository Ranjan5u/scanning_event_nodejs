import express, { Router } from "express";
import pool from "../db.js";
const router = Router();
let totalConnections = 0;
let freeConnections = 0;
let usedConnections = 0;
let waitingClients = 0;

// When a new connection is created
pool.on('connection', function (connection) {
    totalConnections++;
    freeConnections++;
    console.log('New connection created');
});

// When a connection is released back to the pool
pool.on('release', function (connection) {
    freeConnections++;
    usedConnections--;
    console.log('Connection released');
});

// When a connection is acquired by a client
pool.on('acquire', function (connection) {
    freeConnections--;
    usedConnections++;
    console.log('Connection acquired');
});

// When a client has to wait for a connection
pool.on('enqueue', function () {
    waitingClients++;
    console.log('A client is waiting for a connection');
});

// When a client is done waiting for a connection
pool.on('dequeue', function () {
    waitingClients--;
    console.log('A client was dequeued (got a connection)');
});


router.get("/debug/pool", async (req, res) => {

    return res.json({
        totalConnections,
        freeConnections,
        usedConnections,
        waitingClients
    });
});

export default router;