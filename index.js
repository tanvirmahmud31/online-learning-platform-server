const express = require('express');
const app = express()
const cors = require('cors')
const { MongoClient, ServerApiVersion, Db, ObjectId } = require('mongodb');
const port = 3000

app.use(cors())
app.use(express.json())



const uri = "mongodb+srv://online-courses:LcVrS3rMF8TJWoWf@cluster0.zashygh.mongodb.net/?appName=Cluster0";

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
        await client.connect();

        const db = client.db('online-courses')
        const coursesCollection = db.collection('courses')

        app.get('/courses', async (req, res) => {
            const result = await coursesCollection.find().toArray()
            //console.log(result);
            res.send(result)
        })

        app.get("/popular-courses", async (req, res) => {
            const result = await coursesCollection.find().sort({ rating: -1,students: -1,}).limit(6).toArray();
            res.send(result);
        });

        // course details
        app.get('/courses/:id',async(req,res)=>{
            const {id} = req.params;
            const objectId = new ObjectId(id);
            const result = await coursesCollection.findOne({_id :objectId});

            res.send(result)
        })

        // add course

        app.post('/courses',async(req,res)=>{
            const data = req.body;
            //console.log(data)
            const result =await coursesCollection.insertOne(data);

            res.send({
                success: true,
                result
            })
        })








        // Send a ping to confirm a successful connection
        await client.db("admin").command({ ping: 1 });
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