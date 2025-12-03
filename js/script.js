document.addEventListener("DOMContentLoaded", () => {
    fetchData();
    createPetals(); // Chạy hiệu ứng hoa rơi sau khi DOM đã tải xong
});

let globalData = {};

async function fetchData() {
    try {
        const response = await fetch('data.json');
        globalData = await response.json();
        
        // Hide loader
        setTimeout(() => {
            const loader = document.getElementById('loader');
            if (loader) {
                loader.classList.add('opacity-0');
                setTimeout(() => {
                    loader.style.display = 'none';
                }, 500);
            }
        }, 1000);

        renderPage(globalData);
    } catch (error) {
        console.error("Error loading data:", error);
        alert("Không thể tải dữ liệu thiệp cưới! Hãy kiểm tra file data.json");
    }
}

// Hàm tạo cánh hoa rơi (Đã fix lỗi null)
function createPetals() {
    const container = document.getElementById('petals-container');
    if (!container) return; // Kiểm tra an toàn

    const petalCount = 25; // Số lượng cánh hoa vừa phải
    
    for (let i = 0; i < petalCount; i++) {
        const petal = document.createElement('div');
        petal.classList.add('petal');
        
        // Random kích thước, vị trí, thời gian rơi
        const size = Math.random() * 10 + 10 + 'px'; // 10px - 20px
        petal.style.width = size;
        petal.style.height = size;
        petal.style.left = Math.random() * 100 + 'vw';
        
        // Random thời gian animation để nhìn tự nhiên hơn
        const duration = Math.random() * 5 + 8 + 's'; // 8s - 13s
        const delay = Math.random() * 5 + 's';
        
        petal.style.animationDuration = duration;
        petal.style.animationDelay = delay;
        
        container.appendChild(petal);
    }
}

function renderPage(data) {
    // 1. Config & Meta
    document.title = data.meta.title;
    
    // Music logic
    const audio = document.getElementById('bg-music');
    const musicBtn = document.getElementById('music-control');
    const musicIcon = document.getElementById('music-icon');
    
    if (data.config.musicUrl) {
        audio.src = data.config.musicUrl;
        musicBtn.classList.remove('hidden');
        
        // Toggle Music
        musicBtn.addEventListener('click', () => {
            if (audio.paused) {
                audio.play();
                musicIcon.classList.remove('fa-music');
                musicIcon.classList.add('fa-pause');
                musicBtn.classList.add('animate-spin-slow');
            } else {
                audio.pause();
                musicIcon.classList.add('fa-music');
                musicIcon.classList.remove('fa-pause');
                musicBtn.classList.remove('animate-spin-slow');
            }
        });

        // Auto play attempt
        if (data.config.musicAutoplay) {
            const playPromise = audio.play();
            if (playPromise !== undefined) {
                playPromise.catch(() => {
                    document.body.addEventListener('click', () => {
                        audio.play();
                        musicIcon.classList.remove('fa-music');
                        musicIcon.classList.add('fa-pause');
                        musicBtn.classList.add('animate-spin-slow');
                    }, { once: true });
                });
            }
        }
    }

    // 2. Hero Section
    const hero = data.hero;
    const heroSection = document.getElementById('hero');
    // Set background image
    heroSection.style.backgroundImage = `url('${hero.bgImage}')`;
    
    document.getElementById('hero-greeting').innerText = hero.greeting;
    document.getElementById('hero-groom').innerText = hero.groom;
    document.getElementById('hero-bride').innerText = hero.bride;
    
    const dateObj = new Date(hero.date);
    const dateStr = dateObj.toLocaleDateString('vi-VN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    document.getElementById('hero-date').innerText = dateStr;
    
    document.getElementById('footer-names').innerText = `${hero.groom} & ${hero.bride}`;

    startCountdown(hero.date);

    // 3. About Section
    document.getElementById('groom-name').innerText = data.about.groom.name;
    document.getElementById('groom-desc').innerText = data.about.groom.description;
    document.getElementById('groom-img').src = data.about.groom.image;

    document.getElementById('bride-name').innerText = data.about.bride.name;
    document.getElementById('bride-desc').innerText = data.about.bride.description;
    document.getElementById('bride-img').src = data.about.bride.image;

    // 4. Events
    const eventContainer = document.getElementById('event-list');
    data.events.forEach(event => {
        const html = `
            <div class="glass-card p-6 rounded-lg w-full md:w-[45%] hover:shadow-xl transition duration-300">
                <h3 class="font-script text-4xl text-wedding-gold mb-2">${event.title}</h3>
                <p class="font-bold text-lg mb-1"><i class="far fa-clock mr-2 text-wedding-gold"></i>${event.time}</p>
                <p class="font-bold mb-1"><i class="fas fa-map-marker-alt mr-2 text-wedding-gold"></i>${event.location}</p>
                <p class="text-gray-500 mb-4 text-sm">${event.address}</p>
                <a href="${event.mapLink}" target="_blank" class="inline-block px-6 py-2 bg-black text-white rounded hover:bg-wedding-gold transition">
                    Xem bản đồ
                </a>
            </div>
        `;
        eventContainer.innerHTML += html;
    });

    // 5. Banking
    const bankContainer = document.getElementById('bank-list');
    data.banking.forEach(bank => {
        const html = `
            <div class="border border-gray-200 rounded-lg p-6 text-center hover:shadow-xl transition bg-white">
                <h3 class="font-bold text-xl mb-4 text-wedding-gold uppercase">${bank.title}</h3>
                <img src="${bank.qrImage}" alt="QR Code" class="w-40 h-40 mx-auto mb-4 object-contain border p-1">
                <p class="font-bold text-gray-800">${bank.bankName}</p>
                <p class="text-gray-600">${bank.accountName}</p>
                <div class="flex justify-center items-center gap-2 mt-2 bg-gray-50 py-2 rounded border border-dashed border-gray-300">
                    <span class="font-mono text-lg font-bold text-wedding-gold">${bank.accountNumber}</span>
                    <button onclick="copyToClipboard('${bank.accountNumber}')" class="text-gray-500 hover:text-black" title="Sao chép">
                        <i class="far fa-copy"></i>
                    </button>
                </div>
            </div>
        `;
        bankContainer.innerHTML += html;
    });

    // 6. Gallery (Masonry Logic Updated)
    const galleryContainer = document.getElementById('gallery-grid');
    data.gallery.forEach(imgUrl => {
        const html = `
            <div class="break-inside-avoid mb-6 rounded-xl overflow-hidden shadow-lg hover:shadow-2xl transition duration-500 transform hover:scale-[1.02] cursor-pointer group">
                <img src="${imgUrl}" loading="lazy" class="w-full h-auto object-cover" onclick="alert('Tính năng xem ảnh fullsize đang phát triển!')">
                <div class="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 transition duration-300"></div>
            </div>
        `;
        galleryContainer.innerHTML += html;
    });

    // 7. RSVP Form
    const form = document.getElementById('rsvp-form');
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const btn = document.getElementById('btn-submit');
        const originalText = btn.innerText;
        btn.innerText = "ĐANG GỬI...";
        btn.disabled = true;

        const formData = new FormData(form);
        
        fetch(data.config.googleScriptUrl, {
            method: 'POST',
            body: formData,
            mode: 'no-cors' 
        })
        .then(() => {
            alert("Cảm ơn bạn! Chúng tôi đã nhận được xác nhận.");
            form.reset();
        })
        .catch(error => {
            console.error('Error!', error.message);
            alert("Có lỗi xảy ra, vui lòng thử lại sau.");
        })
        .finally(() => {
            btn.innerText = originalText;
            btn.disabled = false;
        });
    });
}

function startCountdown(targetDate) {
    const countDownDate = new Date(targetDate).getTime();
    const container = document.getElementById('countdown');

    const interval = setInterval(function() {
        const now = new Date().getTime();
        const distance = countDownDate - now;

        if (distance < 0) {
            clearInterval(interval);
            container.innerHTML = "<div class='text-2xl font-bold text-white'>Đám cưới đã diễn ra!</div>";
            return;
        }

        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);

        // Style box trong suốt cho Luxury theme
        const boxClass = "flex flex-col items-center bg-black/40 backdrop-blur-sm border border-white/20 text-white p-3 rounded-lg w-16 md:w-20 shadow-lg";
        const numClass = "text-2xl md:text-3xl font-bold font-body";
        const labelClass = "text-[10px] uppercase tracking-wider mt-1";

        container.innerHTML = `
            <div class="${boxClass}"><span class="${numClass}">${days}</span><span class="${labelClass}">Ngày</span></div>
            <div class="${boxClass}"><span class="${numClass}">${hours}</span><span class="${labelClass}">Giờ</span></div>
            <div class="${boxClass}"><span class="${numClass}">${minutes}</span><span class="${labelClass}">Phút</span></div>
            <div class="${boxClass}"><span class="${numClass}">${seconds}</span><span class="${labelClass}">Giây</span></div>
        `;
    }, 1000);
}

function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
        const toast = document.getElementById('toast');
        toast.classList.remove('translate-x-full');
        setTimeout(() => {
            toast.classList.add('translate-x-full');
        }, 3000);
    });
}