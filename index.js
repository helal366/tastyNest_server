const express = require('express');
const cors = require('cors');
const app = express();
const port = process.env.PORT || 5000;
require('dotenv').config();
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
// middlewire
app.use(cors());
app.use(express.json());

const uri = `mongodb+srv://${process.env.USER_NAME}:${process.env.USER_PASSWORD}@cluster0.rxrhcfh.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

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
    // await client.connect();

    // create database
    const recipesCollection = client.db('recipesList').collection('recipes');

    // create recipe
    app.post('/recipes', async (req, res) => {
      const newRecipe = req.body;
      const result = await recipesCollection.insertOne(newRecipe);
      res.send(result);
    })

    // read all recipes
    app.get('/recipes', async (req, res) => {
      const result = await recipesCollection.find().toArray();
      res.send(result)
    })
    // read single recipe
    app.get('/recipes/:id', async (req, res) => {
      const id = req.params.id;
      

      const query = {
        _id: new ObjectId(id)
      };
      const result = await recipesCollection.findOne(query);
      res.send(result)
    })
    // update like count
    app.patch('/recipes/:id', async (req, res) => {
      const id = req.params.id;
      

      const likeCount = req.body.likeCount;
      const filter = {
        _id: new ObjectId(id)
      }
      const updatedDoc = {
        $set: {
          likeCount
        }
      }
      const result = await recipesCollection.updateOne(filter, updatedDoc);
      res.send(result)

    });
    // delete single recipe
    app.delete('/recipes/:id', async (req, res) => {
      const id = req.params.id;
      

      const query = {
        _id: new ObjectId(id)
      };
      const result = await recipesCollection.deleteOne(query);
      res.send(result)
    })
    // update single recipe
    app.put('/recipes/:id', async (req, res) => {
      const id = req.params.id;
     

      const filter = {
        _id: new ObjectId(id)
      };
      const updatedRecipe = req.body;
      const updatedDoc = {
        $set: updatedRecipe
      };
      const result = await recipesCollection.updateOne(filter, updatedDoc);
      res.send(result);
    });
    // top six likeCount sort and limit
    app.get('/top-recipes/', async (req, res) => {
      try {

        // const result = await recipesCollection.find().sort({
        //   likeCount: -1,
        //   preparationTimeMin: 1
        // }).limit(6).toArray()
        const result=await recipesCollection.aggregate([
          {$sort: {likeCount: -1, _id: 1}}, {$limit: 6}
        ]).toArray()
        res.send(result);
      } catch (error) {
        console.error('Error in /recipes/top-six-like-count:', error);
        res.status(500).send({ error: 'Something went wrong on the server' });
      }
    })
    // Send a ping to confirm a successful connection
    // await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);

app.get('/', (req, res) => {
  res.send('tastyNest is runnig now')
  console.log('tastyNest server is running ')
});
app.listen(port, () => {
  console.log(`server is running on port ${port}`)
})