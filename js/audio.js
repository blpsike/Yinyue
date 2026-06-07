var audio = document.getElementById('audioTag');
var pauseBtn = document.getElementById('playPause');
var musicTitle = document.getElementById('music-title');
var author = document.getElementById('author-name');
var progressTotal = document.getElementById('progress-total');
var progress = document.getElementById('progress');
var playedTime = document.getElementById('playedTime');
var audioTime = document.getElementById('audioTime');
var skipForward = document.getElementById('skipForward');
var skipBackward = document.getElementById('skipBackward');
var volumeBtn = document.getElementById('volume');
var volumeSlider = document.getElementById('volumn-togger');
var playModeBtn = document.getElementById('playMode');
var speedBtn = document.getElementById('speed');
var listBtn = document.getElementById('list');
var musicList = document.getElementById('music-list');
var closeList = document.getElementById('close-list');
var recordImg = document.getElementById('record-img');
var mvBtn = document.getElementById('MV');

// ==================== 动态创建MV弹窗 ====================
var mvMask = document.createElement('div');
mvMask.id = 'mvMask';
mvMask.innerHTML = '<div class="mv-content"><span id="mvClose">&times;</span><video id="mvVideo" controls style="width:100%;display:block;"></video></div>';
mvMask.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.92);display:none;justify-content:center;align-items:center;z-index:1000;';
document.body.appendChild(mvMask);

var mvVideo = document.getElementById('mvVideo');
var mvClose = document.getElementById('mvClose');

// 动态添加样式
var style = document.createElement('style');
style.textContent = `
#mvMask.show { display: flex !important; }
.mv-content { position: relative; width: 80%; max-width: 900px; background: #000; border-radius: 4px; overflow: hidden; box-shadow: 0 0 30px rgba(0,0,0,0.8); }
#mvClose { position: absolute; top: -50px; right: 0; color: #fff; font-size: 36px; cursor: pointer; z-index: 1001; line-height: 40px; width: 40px; text-align: center; }
#mvClose:hover { color: #42b680; }
.all-list div.active { color: #42b680 !important; background: rgba(66,182,128,0.15) !important; border-left: 3px solid #42b680 !important; }
`;
document.head.appendChild(style);

// ==================== 音乐数据 ====================
var musicId = 0;
var musicData = [
    ['24215220137', '陈之奂', './mp3/music0.mp3', './img/record0.jpg', './mp4/video0.mp4'],
    ['Yesterday', 'Alok/Sofi tukker', './mp3/music1.mp3', './img/record1.jpg', './mp4/video1.mp4'],
    ['江南烟雨色', '杨树人', './mp3/music2.mp3', './img/record2.jpg', './mp4/video2.mp4'],
    ['Vision pt.II', 'Vic', './mp3/music3.mp3', './img/record3.jpg', './mp4/video3.mp4'],
];

// 播放模式：0-单曲循环 1-顺序播放 2-随机播放
var playMode = 0;
var modeIcons = ['./img/mode1.png', './img/mode2.png', './img/mode3.png'];
var modeTitles = ['单曲循环', '顺序播放', '随机播放'];

var speedList = [0.5, 0.75, 1.0, 1.25, 1.5, 2.0];
var currentSpeedIndex = 2; // 默认1.0x
var isMuted = false;
var lastVolume = audio.volume || 0.5; // 修正：初始化为当前音量

// ==================== 工具函数 ====================
// 高亮播放列表中的当前歌曲
function updateListHighlight() {
    var items = document.querySelectorAll('.all-list div');
    items.forEach(function(item, index) {
        if (index === musicId) {
            item.classList.add('active');
            item.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        } else {
            item.classList.remove('active');
        }
    });
}

// 绑定播放列表点击事件
function bindListEvents() {
    var items = document.querySelectorAll('.all-list div');
    items.forEach(function(item, index) {
        item.addEventListener('click', function() {
            musicId = index;
            initAndPlay();
        });
    });
}

// ==================== 核心播放逻辑 ====================
// 初始化当前歌曲信息
function initMusic() {
    var data = musicData[musicId];
    audio.src = data[2];
    audio.load();
    progress.style.width = '0%';
    playedTime.innerText = '00:00';
    audioTime.innerText = '00:00';
    musicTitle.innerText = data[0];
    author.innerText = data[1];
    recordImg.style.backgroundImage = 'url(' + data[3] + ')';
    document.body.style.backgroundImage = 'url(./img/bg' + musicId + '.png)';
    updateListHighlight();
    audio.onloadedmetadata = function() {
        audioTime.innerText = transTime(audio.duration);
    };
}

// 播放
function playMusic() {
    var promise = audio.play();
    if (promise !== undefined) {
        promise.catch(function() {
            console.warn('自动播放被浏览器阻止');
        });
    }
    pauseBtn.classList.remove('icon-play');
    pauseBtn.classList.add('icon-pause');
    recordImg.classList.add('rotate-play');
    recordImg.classList.remove('rotate-pause');
}

// 暂停
function pauseMusic() {
    audio.pause();
    pauseBtn.classList.remove('icon-pause');
    pauseBtn.classList.add('icon-play');
    recordImg.classList.remove('rotate-play');
    recordImg.classList.add('rotate-pause');
}

// 初始化并播放（使用 canplaythrough 确保加载完成）
function initAndPlay() {
    initMusic();
    // 移除之前绑定的监听，避免重复
    audio.oncanplaythrough = null;
    audio.oncanplaythrough = function() {
        playMusic();
        audio.oncanplaythrough = null;
    };
    // 如果已经加载完成，直接播放
    if (audio.readyState >= 3) {
        playMusic();
        audio.oncanplaythrough = null;
    }
}

// ==================== 三种播放模式切换 ====================
// 下一首
function nextSong() {
    if (playMode === 0) {
        audio.currentTime = 0;
        playMusic();
        return;
    } else if (playMode === 2) {
        var nextId;
        do {
            nextId = Math.floor(Math.random() * musicData.length);
        } while (nextId === musicId && musicData.length > 1);
        musicId = nextId;
    } else {
        musicId = (musicId + 1) % musicData.length;
    }
    initAndPlay();
}

// 上一首
function prevSong() {
    if (playMode === 0) {
        audio.currentTime = 0;
        playMusic();
        return;
    } else if (playMode === 2) {
        var prevId;
        do {
            prevId = Math.floor(Math.random() * musicData.length);
        } while (prevId === musicId && musicData.length > 1);
        musicId = prevId;
    } else {
        musicId = (musicId - 1 + musicData.length) % musicData.length;
    }
    initAndPlay();
}

// ==================== 事件绑定 ====================
// 播放/暂停按钮
pauseBtn.addEventListener('click', function() {
    if (audio.paused) playMusic();
    else pauseMusic();
});

// 更新进度条与当前时间
audio.ontimeupdate = function() {
    if (audio.duration && !isNaN(audio.duration)) {
        var percent = (audio.currentTime / audio.duration) * 100;
        progress.style.width = percent + '%';
        playedTime.innerText = transTime(audio.currentTime);
    }
};

// 歌曲结束自动切换
audio.onended = function() {
    if (playMode === 0) {
        audio.currentTime = 0;
        playMusic();
    } else if (playMode === 2) {
        var nextId;
        do {
            nextId = Math.floor(Math.random() * musicData.length);
        } while (nextId === musicId && musicData.length > 1);
        musicId = nextId;
        initAndPlay();
    } else {
        musicId = (musicId + 1) % musicData.length;
        initAndPlay();
    }
};

// 进度条点击跳转
progressTotal.addEventListener('click', function(e) {
    var rect = progressTotal.getBoundingClientRect();
    var clickX = e.clientX - rect.left;
    var percent = Math.max(0, Math.min(100, (clickX / rect.width) * 100));
    progress.style.width = percent + '%';
    audio.currentTime = (percent / 100) * audio.duration;
});

// 进度条拖拽
var isDragging = false;
function updateProgressFromMouse(e) {
    var rect = progressTotal.getBoundingClientRect();
    var x = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
    var percent = (x / rect.width) * 100;
    progress.style.width = percent + '%';
    if (audio.duration && !isNaN(audio.duration)) {
        audio.currentTime = (percent / 100) * audio.duration;
    }
}

progressTotal.addEventListener('mousedown', function(e) {
    e.preventDefault(); // 防止选中文本
    isDragging = true;
    updateProgressFromMouse(e);
});

document.addEventListener('mousemove', function(e) {
    if (isDragging) updateProgressFromMouse(e);
});

document.addEventListener('mouseup', function() {
    isDragging = false;
});

// 上一首/下一首按钮
skipBackward.addEventListener('click', prevSong);
skipForward.addEventListener('click', nextSong);

// 播放模式切换
playModeBtn.addEventListener('click', function() {
    playMode = (playMode + 1) % 3;
    playModeBtn.style.backgroundImage = 'url(' + modeIcons[playMode] + ')';
    playModeBtn.title = modeTitles[playMode];
});

// 倍速切换
speedBtn.addEventListener('click', function() {
    currentSpeedIndex = (currentSpeedIndex + 1) % speedList.length;
    audio.playbackRate = speedList[currentSpeedIndex];
    speedBtn.innerText = speedList[currentSpeedIndex] + 'x';
});

// 音量滑块（修正：转换为0~1）
volumeSlider.addEventListener('input', function() {
    var val = parseFloat(this.value) / 100;
    audio.volume = val;
    lastVolume = val;
    isMuted = val === 0;
});
// 初始化滑块显示
volumeSlider.value = (audio.volume || 0.5) * 100;

// 静音按钮
volumeBtn.addEventListener('click', function() {
    if (isMuted) {
        audio.volume = lastVolume || 0.5;
        volumeSlider.value = audio.volume * 100;
        isMuted = false;
    } else {
        lastVolume = audio.volume;
        audio.volume = 0;
        volumeSlider.value = 0;
        isMuted = true;
    }
});

// 播放列表显示/隐藏
listBtn.addEventListener('click', function() {
    musicList.style.display = 'block';
    closeList.style.display = 'block';
    musicList.classList.remove('list-card-hide');
    musicList.classList.add('list-card-show');
});

closeList.addEventListener('click', function() {
    musicList.classList.remove('list-card-show');
    musicList.classList.add('list-card-hide');
    closeList.style.display = 'none';
    setTimeout(function() {
        musicList.style.display = 'none';
    }, 1000);
});

// 记录MV打开前的播放状态
var mvWasPlaying = false;

// MV播放
mvBtn.addEventListener('click', function() {
    mvWasPlaying = !audio.paused;
    pauseMusic();
    mvMask.classList.add('show');
    mvVideo.src = musicData[musicId][4];
    mvVideo.load();
    var playPromise = mvVideo.play();
    if (playPromise !== undefined) {
        playPromise.catch(function(err) {
            console.warn('MV播放失败:', err);
        });
    }
});

// 关闭MV（恢复播放）
function closeMV() {
    mvMask.classList.remove('show');
    mvVideo.pause();
    mvVideo.src = '';
    if (mvWasPlaying) {
        playMusic();
    }
}

mvClose.addEventListener('click', function(e) {
    e.stopPropagation();
    closeMV();
});

mvMask.addEventListener('click', function(e) {
    if (e.target === mvMask) {
        closeMV();
    }
});

// ==================== 初始化 ====================
bindListEvents();
initMusic();
if (playModeBtn) {
    playModeBtn.style.backgroundImage = 'url(' + modeIcons[playMode] + ')';
    playModeBtn.title = modeTitles[playMode];
}



// ==================== 时间格式化函数 ====================
/**
 * 格式化时间显示，补零对齐
 * @param {string} value 用冒号分隔的时间字符串，例如 "2:5:8"
 * @returns {string} 补零后的字符串，例如 "02:05:08"
 */
function formatTime(value) {
    var time = '';
    var s = value.split(':');
    var i = 0;
    for (; i < s.length - 1; i++) {
        time += s[i].length == 1 ? '0' + s[i] : s[i];
        time += ':';
    }
    time += s[i].length == 1 ? '0' + s[i] : s[i];
    return time;
}

/**
 * 将秒数转换为时间字符串，自动处理小时
 * @param {number} value 总秒数
 * @returns {string} 格式化后的时间，如 "03:45" 或 "01:02:03"
 */
function transTime(value) {
    var time = '';
    var h = parseInt(value / 3600);
    value %= 3600;
    var m = parseInt(value / 60);
    var s = parseInt(value % 60);
    if (h > 0) {
        time = formatTime(h + ':' + m + ':' + s);
    } else {
        time = formatTime(m + ':' + s);
    }
    return time;
}