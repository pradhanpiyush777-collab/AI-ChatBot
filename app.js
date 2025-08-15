const messageInput = document.querySelector(".message-input");
const chatBody = document.querySelector(".chat-body");
const sendMessageButton = document.querySelector("#send-message");
const fileUploadWrapper = document.querySelector(".file-upload-wrapper");
const chatFormFlex = document.querySelector(".chat-form-flex");
const chatForm = document.querySelector(".chat-form");
const chatFormContainer = document.querySelector(".chat-form-container");
const insertImage = document.querySelector(".insert-image");
const chatToggler = document.querySelector(".chatbot-toggler");
const closeChatbot = document.querySelector("#close-chatbot");

const fileInput = document.querySelector("#file-input");

const fileCancelButton = document.querySelector(".insert-image");

const initialInputHeight = messageInput.scrollHeight;

const API_KEY = "AIzaSyCBP1ur7pCHM1iJsAp3R_vY78OCrCawa30";
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${API_KEY}`;

let userData = {
  message: null,
  file: {
    mimeType: null,
    data: null,
  },
};

const chatHistory = [];

// Generate bot response using API
async function generateBotResponse(incomingMessageDiv) {
  const messageText = incomingMessageDiv.querySelector(".message-text");

  // Add user message to history
  chatHistory.push({
    role: "user",
    parts: [
      { text: userData.message },
      ...(userData.file.data ? [{ inlineData: userData.file }] : []),
    ],
  });

  // API request option
  const requestOption = {
    method: "POST",
    header: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: chatHistory,
    }),
  };

  //Fetch bot response from API
  try {
    const response = await fetch(API_URL, requestOption);
    const data = await response.json();

    if (!response.ok) throw new Error(data.error.message);

    // Extract text from bot's response
    let apiResponseText = data.candidates[0].content.parts[0].text
      .replace(/\*\*(.*?)\*\*/g, "$1")
      .trim();
    messageText.innerText = apiResponseText;

    // Add bot response to history
    chatHistory.push({
      role: "model",
      parts: [{ text: apiResponseText }],
    });
    // console.log(data);
  } catch (error) {
    // console.log(error);
    messageText.innerText = error.message;
    messageText.style.color = "red";
  } finally {
    // reset user data
    userData.file = {};
    incomingMessageDiv.classList.remove("thinking");
    chatBody.scrollTo({ top: chatBody.scrollHeight, behavior: "smooth" });
  }
}

// create message element return div
function createMessageElement(content, ...classes) {
  let div = document.createElement("div");
  div.classList.add("message", ...classes);
  div.innerHTML = content;
  return div;
}

// handle user message
function handleOutgoingMessage(e) {
  e.preventDefault();

  if (insertImage.children[0]) {
    insertImage.children[0].remove();
    insertImage.classList.remove("attach-file-image");
  }

  userData.message = messageInput.value.trim();
  messageInput.dispatchEvent(new Event("input"));

  // Create and display user message
  const messageContent = `<div class="message-text"></div>
                        ${
                          userData.file.data
                            ? `<img src="data:${userData.file.mimeType};base64,${userData.file.data}" class="attachment" />`
                            : ""
                        }  
  `;

  const outgoingMessageDiv = createMessageElement(
    messageContent,
    "user-message"
  );
  outgoingMessageDiv.querySelector(".message-text").textContent =
    userData.message;
  chatBody.appendChild(outgoingMessageDiv);
  chatBody.scrollTo({ top: chatBody.scrollHeight, behavior: "smooth" });
  messageInput.value = "";

  // Simulate bot response with thinking indicator after a delay
  setTimeout(() => {
    const messageContent = `<img src="images/bot_avtar.png" alt="chatbox-img" class="bot-avtar">

    <div class="message-text">
        <div class="thinking-indicator">
            <div class="dot"></div>
            <div class="dot"></div>
            <div class="dot"></div>
        </div>
    </div>`;

    const incomingMessageDiv = createMessageElement(
      messageContent,
      "bot-message",
      "thinking"
    );
    chatBody.appendChild(incomingMessageDiv);
    chatBody.scrollTo({ top: chatBody.scrollHeight, behavior: "smooth" });
    generateBotResponse(incomingMessageDiv);
  }, 600);
}

// Handle enter key press to send message
messageInput.addEventListener("keydown", (e) => {
  const userMessage = e.target.value.trim();
  if (
    e.key === "Enter" &&
    userMessage &&
    !e.shiftKey &&
    window.innerWidth > 768
  ) {
    handleOutgoingMessage(e);
    messageInput.style.height = `${initialInputHeight}px`;
  }
});

//Adjust input field height dynamically
messageInput.addEventListener("input", () => {
  messageInput.style.height = `${initialInputHeight}px`;
  messageInput.style.height = `${messageInput.scrollHeight}px`;
});

// get image from our system
fileInput.addEventListener("change", () => {
  const file = fileInput.files[0];
  if (!file) return;

  const reader = new FileReader();

  reader.onload = (e) => {
    let div = document.createElement("div");
    div.classList.add("insert");

    const img = document.createElement("img");
    img.src = e.target.result;
    img.classList.add("attach-img");

    div.appendChild(img);

    div.innerHTML += `<button type="button" id="file-cancel" class="material-symbols-outlined">
        close
       </button>`;

    insertImage.appendChild(div);

    div.parentElement.classList.add("attach-file-image");

    const base64Image = e.target.result.split(",")[1];

    // set image data to userdata file
    userData.file = {
      data: base64Image,
      mimeType: file.type,
    };

    fileInput.value = "";
  };

  reader.readAsDataURL(file);
});

// Handle image file to upload
document
  .querySelector("#file-upload")
  .addEventListener("click", () => fileInput.click());

// Handle to cancel image
fileCancelButton.addEventListener("click", (e) => {
  if (e.target.id === "file-cancel") {
    userData.file = {};
    e.target.parentElement.remove();
    if (fileCancelButton.children.length < 1) {
      fileCancelButton.classList.remove("attach-file-image");
    }
  }
});

// Emoji picker

const pickerOptions = {
  theme: "light",
  skinTonePosition: "none",
  previewPosition: "none",
  onEmojiSelect: (emoji) => {
    const { selectionStart: start, selectionEnd: end } = messageInput;
    messageInput.setRangeText(emoji.native, start, end, "end");
    messageInput.focus();
  },
  onClickOutside: (e) => {
    if (e.target.id === "emoji-picker") {
      document.body.classList.toggle("show-emoji-picker");
    } else {
      document.body.classList.remove("show-emoji-picker");
    }
  },
};
const picker = new EmojiMart.Picker(pickerOptions);
chatForm.insertBefore(picker, chatFormContainer);

chatToggler.addEventListener("click", () =>
  document.body.classList.toggle("show-chatbot")
);

closeChatbot.addEventListener("click", () =>
  document.body.classList.remove("show-chatbot")
);

// Handle click to send message
sendMessageButton.addEventListener("click", (e) => {
  handleOutgoingMessage(e);
});
