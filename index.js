const express = require('express');
const app = express()
const cors = require('cors')
const { MongoClient, ServerApiVersion, Db, ObjectId } = require('mongodb');
const port = 3000
require("dotenv").config();

app.use(cors())
app.use(express.json())



const uri = `mongodb+srv://${process.env.DB_USERNAME}:${process.env.DB_PASSWORD}@cluster0.zashygh.mongodb.net/?appName=Cluster0`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
    }
});

async function run() {
    try {
        // Connect the client to the server	(optional starting in v4.7)
        //await client.connect();

        const db = client.db('online-courses')
        const coursesCollection = db.collection('courses')
        const enrollCollection = db.collection('enrolls');

        app.get('/courses', async (req, res) => {
            const result = await coursesCollection.find().toArray()
            //console.log(result);
            res.send(result)
        })

        app.get("/popular-courses", async (req, res) => {
            const result = await coursesCollection.find().sort({ rating: -1, students: -1, }).limit(6).toArray();
            res.send(result);
        });

        // course details
        app.get('/courses/:id', async (req, res) => {
            const { id } = req.params;
            const objectId = new ObjectId(id);
            const result = await coursesCollection.findOne({ _id: objectId });

            res.send(result)
        })

        // add course

        app.post('/courses', async (req, res) => {
            const data = req.body;
            //console.log(data)
            const result = await coursesCollection.insertOne(data);

            res.send({
                success: true,
                result
            })
        })
        // my courses

        app.get('/my-courses', async (req, res) => {
            const email = req.query.email
            const result = await coursesCollection.find({ instructorEmail: email }).toArray();

            res.send({
                success: true,
                result
            })
        })

        // delete course

        app.delete('/courses/:id', async (req, res) => {
            const { id } = req.params;
            const objectId = new ObjectId(id);
            const result = await coursesCollection.deleteOne({ _id: objectId });

            res.send({
                success: true,
                result
            })
        })

        app.get("/search", async (req, res) => {
            const search_text = req.query.search
            const result = await coursesCollection.find({ title: { $regex: search_text, $options: "i" } }).toArray()
            res.send(result)
        })

        // update courses

        app.put('/courses/:id', async (req, res) => {
            const { id } = req.params;
            const data = req.body;
            const objectId = new ObjectId(id);

            const filtered = { _id: objectId };
            const update = {
                $set: data,
            }
            const result = await coursesCollection.updateOne(filtered, update);

            res.send(result)
        })

        // enroll in a course
        // was "/enrolls/:id" but the frontend posts to plain "/enrolls" with
        // no id in the URL, so the old route never matched (404).
        app.post("/enrolls", async (req, res) => {
            const data = req.body
            const result = await enrollCollection.insertOne(data)

            //   const filter = {_id: new ObjectId(id)}
            //   const update = {
            //     $inc: {
            //       downloads: 1
            //     }
            //   }
            //   const downloadCounted = await modelCollection.updateOne(filter, update)

            res.send({
                success: true,
                result
            })
        })

        // my enrolled courses
        // was filtering by "instructorEmail" (the course creator's email),
        // so a student's own enrollments never showed up. Enroll documents
        // carry the enrolling student's email as "studentEmail".
        app.get('/my-enrolls', async (req, res) => {
            const email = req.query.email;
            const result = await enrollCollection.find({ studentEmail: email }).toArray();

            res.send({
                success: true,
                result
            })
        })



        // Send a ping to confirm a successful connection
        //await client.db("admin").command({ ping: 1 });
        console.log("Pinged your deployment. You successfully connected to MongoDB!");
    } finally {
        // Ensures that the client will close when you finish/error
        //await client.close();
    }
}
run().catch(console.dir);






app.get('/', (req, res) => {
    res.send('server is running')
})

app.listen(port, () => {
    console.log(`Example app listening on port ${port}`)
})