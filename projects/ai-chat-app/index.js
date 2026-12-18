import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import { generateText } from "ai";
import { google } from "@ai-sdk/google";

// instantiate express app
const app = express();

// configs
app.set("view engine", "ejs");
app.use(express.urlencoded({extended: true}));
app.use(express.static("public"));

// chatSchema
const chatSchema = new mongoose.Schema({
    user_prompt: {type: String, required: true, trim: true},
    ai_response: {type: String, required: true, trim: true}
}, {timestamps: true});

const Chat = mongoose.model("chat", chatSchema);

// const chats = [
//   {
//     user_prompt: "lorem ipsum dollar amit...",
//     ai_response:
//       "lorem ipsum dollar amit... lorem ipsum dollar amit... lorem ipsum dollar amit... lorem ipsum dollar amit... lorem ipsum dollar amit...",
//   }
// ];


// console.log(text);

app.get("/", async (req, res)=> {
    const chats = await Chat.find();
    res.render("home", {chats});
});

app.post("/new", async (req, res) => {
  const prompt = req.body.prompt;
  const { text } = await generateText({
    model: google("gemini-3.5-flash-lite"),
    instructions: `You are a coding assistant.
Rules:
- Only answer programming and web development questions.
- Keep answers short (max 5 lines) and use code examples when helpful.
- If the question is not about coding, reply exactly:
  "Sorry, I can only help with coding questions."`,
    prompt: prompt,
  });

  await Chat.insertOne({user_prompt: prompt, ai_response: text});

  res.redirect("/");
});

// run server
function runApp() {
    app.listen(3000, ()=>console.log('Server is running at: http://localhost:3000'));
}

// connect to the database
mongoose.connect(process.env.MONGO_URI).then(()=>{
    console.log("Connected to the database!");
    runApp();
}).catch((e)=> console.error(e));
