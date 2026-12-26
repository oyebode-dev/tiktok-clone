import { createServer } from "node:http";

const videos = [
  {
    id: 1,
    creator: "@amaka_dev",
    caption: "Coding my own TikTok clone on a phone! 🔥",
    url: "https://www.w3schools.com/html/mov_bbb.mp4",
    likes: 301,
    comments: [
      { user: "@lagos_vibes", text: "Clean code!" },
      { user: "@oyebode_dev", text: "Built on mobile! 🚀" }
    ]
  },
  {
    id: 2,
    creator: "@lagos_vibes",
    caption: "Weekend energy ✨",
    url: "https://www.w3schools.com/html/mov_bbb.mp4",
    likes: 2100,
    comments: [
      { user: "@amaka_dev", text: "So smooth!" }
    ]
  }
];

const server = createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || "localhost:3000"}`);

  if (url.pathname === "/feed") {
    res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
    return res.end(JSON.stringify(videos));
  }

  if (url.pathname === "/like") {
    const video = videos.find(v => v.id === Number(url.searchParams.get("id")));
    if (!video) {
      res.writeHead(404, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ error: "Not found" }));
    }
    video.likes += 1;
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(JSON.stringify(video));
  }

  if (url.pathname === "/comment") {
    const video = videos.find(v => v.id === Number(url.searchParams.get("id")));
    const text = url.searchParams.get("text");
    const rawUser = url.searchParams.get("user") || "@guest";
    const user = rawUser.startsWith("@") ? rawUser : "@" + rawUser;
    if (video && text) video.comments.push({ user, text });
    res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
    return res.end(JSON.stringify(video));
  }

  if (url.pathname === "/upload") {
    const rawCreator = url.searchParams.get("creator") || "@oyebode_dev";
    const creator = rawCreator.startsWith("@") ? rawCreator : "@" + rawCreator;
    const caption = url.searchParams.get("caption") || "My new video!";
    const newVideo = {
      id: Date.now(),
      creator,
      caption,
      url: "https://www.w3schools.com/html/mov_bbb.mp4",
      likes: 1,
      comments: [{ user: creator, text: "First comment! 🔥" }]
    };
    videos.unshift(newVideo);
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(JSON.stringify(newVideo));
  }

  res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
  res.end(`
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        * { box-sizing: border-box; margin: 0; padding: 0; font-family: sans-serif; }
        body { background: #000; color: #fff; overflow: hidden; }
        .top-bar { position: fixed; top: 14px; right: 14px; z-index: 50; }
        .user-pill { background: rgba(0,0,0,0.65); border: 1px solid #444; color: #fff; padding: 6px 12px; border-radius: 20px; font-size: 13px; font-weight: bold; }
        .feed { height: 100vh; overflow-y: scroll; scroll-snap-type: y mandatory; }
        .card { position: relative; height: 100vh; width: 100%; scroll-snap-align: start; background: #111; }
        video { width: 100%; height: 100%; object-fit: cover; }
        .info { position: absolute; bottom: 75px; left: 15px; right: 80px; text-shadow: 0 1px 4px #000; }
        .creator-link { font-size: 16px; font-weight: bold; cursor: pointer; text-decoration: underline; }
        .actions { position: absolute; right: 12px; bottom: 85px; display: flex; flex-direction: column; gap: 18px; align-items: center; }
        .action-btn { background: rgba(0,0,0,0.5); border: none; color: #fff; font-size: 22px; padding: 10px; border-radius: 50%; cursor: pointer; }
        span { font-size: 13px; font-weight: bold; text-shadow: 0 1px 3px #000; }
        .nav { position: fixed; bottom: 0; width: 100%; height: 55px; background: rgba(0,0,0,0.85); display: flex; justify-content: center; align-items: center; border-top: 1px solid #222; }
        .upload-btn { background: linear-gradient(90deg, #25F4EE, #FE2C55); border: none; color: #000; font-weight: 900; font-size: 22px; padding: 4px 18px; border-radius: 8px; cursor: pointer; }
        .drawer { position: fixed; bottom: -100%; left: 0; width: 100%; height: 65vh; background: #fff; color: #111; border-radius: 16px 16px 0 0; transition: bottom 0.3s ease; display: flex; flex-direction: column; z-index: 100; }
        .drawer.open { bottom: 0; }
        .drawer-header { padding: 14px; border-bottom: 1px solid #eee; display: flex; justify-content: space-between; font-weight: bold; }
        .comment-list { flex: 1; overflow-y: auto; padding: 14px; display: flex; flex-direction: column; gap: 10px; }
        .comment-item { background: #f3f3f3; padding: 10px 12px; border-radius: 10px; font-size: 14px; }
        .comment-input { display: flex; padding: 10px; border-top: 1px solid #eee; gap: 8px; }
        .comment-input input { flex: 1; padding: 10px; border: 1px solid #ccc; border-radius: 20px; outline: none; }
        .comment-input button { background: #FE2C55; color: #fff; border: none; padding: 0 16px; border-radius: 20px; font-weight: bold; }
        .stats { display: flex; justify-content: space-around; padding: 16px; background: #f9f9f9; border-bottom: 1px solid #eee; text-align: center; }
      </style>
    </head>
    <body>
      <div class="top-bar">
        <button class="user-pill" id="currentUserBtn" onclick="changeUsername()">👤 @oyebode_dev</button>
      </div>
      <div class="feed" id="feed"></div>
      <input type="file" id="videoPicker" accept="video/*" style="display:none" onchange="handleFileSelect(event)">
      <div class="nav">
        <button class="upload-btn" onclick="document.getElementById('videoPicker').click()">+</button>
      </div>

      <div class="drawer" id="commentDrawer">
        <div class="drawer-header">
          <span id="drawerTitle">Comments</span>
          <button onclick="closeDrawers()" style="background:none;border:none;font-size:18px;font-weight:bold;">✕</button>
        </div>
        <div class="comment-list" id="commentList"></div>
        <div class="comment-input">
          <input type="text" id="newCommentText" placeholder="Add a comment...">
          <button onclick="submitComment()">Post</button>
        </div>
      </div>

      <div class="drawer" id="profileDrawer">
        <div class="drawer-header">
          <span id="profileTitle">@creator</span>
          <button onclick="closeDrawers()" style="background:none;border:none;font-size:18px;font-weight:bold;">✕</button>
        </div>
        <div class="stats" id="profileStats"></div>
        <div class="comment-list" id="profileVideos"></div>
      </div>

      <script>
        const localBlobs = {};
        let allVideos = [];
        let activeVideoId = null;
        let currentUser = localStorage.getItem("tt_user") || "@oyebode_dev";

        function updateUserPill() {
          document.getElementById("currentUserBtn").innerText = "👤 " + currentUser;
        }

        function changeUsername() {
          const name = prompt("Choose your @username:", currentUser);
          if (!name) return;
          currentUser = name.startsWith("@") ? name.trim() : "@" + name.trim();
          localStorage.setItem("tt_user", currentUser);
          updateUserPill();
        }
        async function loadFeed() {
          const res = await fetch('/feed');
                    allVideos = await res.json();
          let html = '';
          for (const v of allVideos) {
            html += '<div class="card">' +
              '<video src="' + (localBlobs[v.id] || v.url) + '" autoplay loop muted playsinline onclick="this.muted = !this.muted"></video>' +
              '<div class="info">' +
                '<div class="creator-link" data-creator="' + v.creator + '" onclick="openProfile(this.dataset.creator)">' + v.creator + '</div>' +
                '<p style="margin-top:6px;font-size:14px;">' + v.caption + '</p>' +
              '</div>' +
              '<div class="actions">' +
                '<div style="text-align:center"><button class="action-btn" onclick="likeVideo(' + v.id + ')">❤️</button><br><span id="likes-' + v.id + '">' + v.likes + '</span></div>' +
                '<div style="text-align:center"><button class="action-btn" onclick="openComments(' + v.id + ')">💬</button><br><span id="comm-' + v.id + '">' + v.comments.length + '</span></div>' +
              '</div>' +
            '</div>';
          }
          document.getElementById('feed').innerHTML = html;
        }


        function openComments(id) {
          closeDrawers();
          activeVideoId = id;
          const video = allVideos.find(v => v.id === id);
          document.getElementById('drawerTitle').innerText = video.comments.length + ' Comments';
          document.getElementById('commentList').innerHTML = video.comments.map(c =>
            '<div class="comment-item"><strong>' + c.user + ':</strong> ' + c.text + '</div>'
          ).join('');
          document.getElementById('commentDrawer').classList.add('open');
        }

        function openProfile(creator) {
          closeDrawers();
          const userVideos = allVideos.filter(v => v.creator === creator);
          const totalLikes = userVideos.reduce((sum, v) => sum + v.likes, 0);
          document.getElementById('profileTitle').innerText = creator;
          document.getElementById('profileStats').innerHTML =
            '<div><strong>' + userVideos.length + '</strong><br><small>Videos</small></div>' +
            '<div><strong>' + totalLikes + '</strong><br><small>Total Likes</small></div>';
          document.getElementById('profileVideos').innerHTML = userVideos.map(v =>
            '<div class="comment-item">🎬 ' + v.caption + ' — ❤️ ' + v.likes + '</div>'
          ).join('');
          document.getElementById('profileDrawer').classList.add('open');
        }

        function closeDrawers() {
          document.getElementById('commentDrawer').classList.remove('open');
          document.getElementById('profileDrawer').classList.remove('open');
        }

        async function submitComment() {
          const input = document.getElementById('newCommentText');
          const text = input.value.trim();
          if (!text || !activeVideoId) return;
          const res = await fetch('/comment?id=' + activeVideoId + '&user=' + encodeURIComponent(currentUser) + '&text=' + encodeURIComponent(text));
          const updated = await res.json();
          const idx = allVideos.findIndex(v => v.id === activeVideoId);
          allVideos[idx] = updated;
          input.value = '';
          document.getElementById('comm-' + activeVideoId).innerText = updated.comments.length;
          openComments(activeVideoId);
        }

        async function handleFileSelect(event) {
          const file = event.target.files[0];
          if (!file) return;
          const caption = prompt('Video caption:') || 'My video!';
          const res = await fetch('/upload?creator=' + encodeURIComponent(currentUser) + '&caption=' + encodeURIComponent(caption));
          const created = await res.json();
          localBlobs[created.id] = URL.createObjectURL(file);
          loadFeed();
        }

        async function likeVideo(id) {
          const res = await fetch('/like?id=' + id);
          const updated = await res.json();
          document.getElementById('likes-' + id).innerText = updated.likes;
        }

        updateUserPill();
        loadFeed();
      </script>
    </body>
    </html>
  `);
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, '0.0.0.0', () => console.log('TikTok v8 live on port ' + PORT));

        
