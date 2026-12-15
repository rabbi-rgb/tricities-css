// Restores the original calendar cards and arrow controls from the site's archived header script.
if (document.body?.classList.contains('home')) {

        (function() {

            /**
             * Fetches and parses a specific events page URL.
             */
            function fetchEventsHTML(url) {
                return fetch(url, { signal: AbortSignal.timeout?.(7000) })
                    .then(response => {
                        if (!response.ok) {
                            throw new Error(`HTTP error! status: ${response.status}`);
                        }
                        return response.text();
                    })
                    .then(htmlText => {
                        const parser = new DOMParser();
                        return parser.parseFromString(htmlText, 'text/html');
                    })
                    .catch(error => {
                        console.error("Error fetching events page:", url, error);
                        return null;
                    });
            }

            /**
             * A robust function to parse date strings like "Month Day, Year".
             */
            function parseRobustDate(dateStr) {
                const months = {
                    january: 0, february: 1, march: 2, april: 3, may: 4, june: 5,
                    july: 6, august: 7, september: 8, october: 9, november: 10, december: 11
                };

                if (!dateStr) return null;
                const cleanedStr = dateStr.replace(/,/g, '').trim().replace(/\s+/g, ' ');
                const parts = cleanedStr.split(' ');

                if (parts.length < 3) return null;

                const monthName = parts[0].toLowerCase();
                const day = parseInt(parts[1], 10);
                const year = parseInt(parts[2], 10);

                if (months.hasOwnProperty(monthName) && !isNaN(day) && !isNaN(year)) {
                    return new Date(year, months[monthName], day);
                } else {
                    return null;
                }
            }

            /**
             * Formats a date string like "Tuesday, July 29, 2025" to "TUESDAY, JULY 29".
             */
            function formatEventDate(dateStr) {
                if (!dateStr) return '';
                const parts = dateStr.split(',');
                if (parts.length < 2) return dateStr;
                // Return "Day, Month Date"
                return `${parts[0]}, ${parts[1]}`.trim().toUpperCase();
            }

            /**
             * The main function to create and inject the featured events section.
             */
            const runTransformation = () => {
                const hero = document.querySelector('#BodyContainer .hp-row-first');
                if (!hero || document.getElementById('injected-upcoming-events-section')) return;
                const today = new Date();
                today.setHours(0, 0, 0, 0);

                const nextMonth = new Date(today);
                nextMonth.setDate(1);
                nextMonth.setMonth(today.getMonth() + 1);

                const monthAfter = new Date(today);
                monthAfter.setDate(1);
                monthAfter.setMonth(today.getMonth() + 2);

                const formatDateParam = (d) => encodeURIComponent(`${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}`);

                const urls = [
                    'https://www.jewishtricities.com/templates/events.htm',
                    `https://www.jewishtricities.com/templates/events.asp?tdate=${formatDateParam(nextMonth)}`,
                    `https://www.jewishtricities.com/templates/events.asp?tdate=${formatDateParam(monthAfter)}`
                ];

                Promise.all(urls.map(url => fetchEventsHTML(url))).then(documents => {
                    const validDocs = documents.filter(doc => doc !== null);
                    if (validDocs.length === 0) return;

                    const threeMonthsLater = new Date(today);
                    threeMonthsLater.setMonth(today.getMonth() + 3);

                    const upcomingEvents = [];
                    const seenEventIds = new Set();

                    validDocs.forEach(eventsDocument => {
                        const allDateGroups = Array.from(eventsDocument.querySelectorAll('#calendar .list_item'));

                        for (const dateGroupEl of allDateGroups) {
                            if (upcomingEvents.length >= 5) break;

                            const dateEl = dateGroupEl.querySelector('.date');
                            if (!dateEl) continue;

                            const dateText = dateEl.textContent.trim();
                            const parsableDateText = dateText.split(',').slice(1).join(',').trim();
                            const eventDate = parseRobustDate(parsableDateText);

                            if (eventDate && eventDate >= today && eventDate <= threeMonthsLater) {
                                const individualEventsInGroup = dateGroupEl.querySelectorAll('.category_item');
                                individualEventsInGroup.forEach(eventEl => {
                                    if (upcomingEvents.length < 5) {
                                        const titleEl = eventEl.querySelector('.event_name');
                                        const title = titleEl ? titleEl.textContent.trim() : 'Unknown';
                                        if (title.toLowerCase().includes('[h]')) return;
                                        const uniqueKey = `${title}-${dateText}`;

                                        if (!seenEventIds.has(uniqueKey)) {
                                            seenEventIds.add(uniqueKey);
                                            eventEl.dataset.rawDate = dateText;
                                            upcomingEvents.push(eventEl);
                                        }
                                    }
                                });
                            }
                        }
                    });

                    const featuredEvents = upcomingEvents;

                    if (featuredEvents.length === 0) {
                        console.log("No upcoming events found to display.");
                        return;
                    }

                    const eventsSection = document.createElement('div');
                    eventsSection.className = 'injected-featured-events-section';
                    eventsSection.id = 'injected-upcoming-events-section';

                    eventsSection.innerHTML = `
                      <div class="injected-featured-events-header">
                        <h2>Upcoming Events</h2>
                      </div>
                    `;

                    const carouselContainer = document.createElement('div');
                    carouselContainer.className = 'injected-events-carousel-container';
                    const carouselWrapper = document.createElement('div');
                    carouselWrapper.className = 'injected-events-carousel-wrapper';

                    featuredEvents.forEach((eventEl) => {
                        const titleEl = eventEl.querySelector('.event_name');
                        const title = titleEl ? titleEl.textContent.trim() : 'Event Title';

                        const rawDate = eventEl.dataset.rawDate || '';
                        const formattedDate = formatEventDate(rawDate);

                        // Get the event time
                        const timeEl = eventEl.querySelector('.event_options > div');
                        let timeText = timeEl ? timeEl.textContent.trim().toUpperCase() : '';
                        if (timeText) {
                            timeText = timeText.replace(/(\d)([AP]M)$/, '$1 $2');
                        }

                        // Combine date and time for the body
                        const dateTimeString = timeText ? `${formattedDate} | ${timeText}` : formattedDate;

                        const descriptionEl = eventEl.querySelector('.event_wrapper > .event_info');
                        const descriptionHTML = descriptionEl ? descriptionEl.innerHTML.trim() : '<p>Join us for a wonderful event.</p>';

                        const imageLinkEl = eventEl.querySelector('.more_info a');
                        const imageUrl = imageLinkEl ? imageLinkEl.href : `https://placehold.co/600x400/eee/ccc?text=Event+Image`;

                        // Link Logic
                        let learnMoreUrl = 'https://www.jewishtricities.com/templates/events.htm';
                        const facebookLinkEl = eventEl.querySelector('a[href*="//www.facebook.com/events/"]');
                        if (facebookLinkEl) {
                            const fbHref = facebookLinkEl.href;
                            const match = fbHref.match(/events\/(\d+)/);
                            if (match && match[1]) {
                                const eventId = match[1];
                                if (/^\d{5}$/.test(eventId)) {
                                    learnMoreUrl = `https://www.jewishtricities.com/tools/events/register_cdo/eventid/${eventId}`;
                                } else {
                                    learnMoreUrl = `https://www.jewishtricities.com/templates/articlecco_cdo/aid/${eventId}`;
                                }
                            }
                        }

                        const card = document.createElement('div');
                        card.className = 'injected-event-card';

                        // Modern Layout: Image Top -> Date -> Title -> Desc -> Button
                        card.innerHTML = `
                          <div class="event-card-image">
                              <a href="${learnMoreUrl}">
                                <img src="${imageUrl}" alt="${title}" onerror="this.onerror=null;this.src='https://placehold.co/600x400/eee/ccc?text=Image+Not+Found';">
                              </a>
                          </div>
                          <div class="event-card-body">
                              <div class="event-meta-date">${dateTimeString}</div>
                              <h3 class="event-title"><a href="${learnMoreUrl}">${title}</a></h3>
                              <div class="event-description-content">${descriptionHTML}</div>
                              <div class="event-card-buttons-container">
                                <a href="${learnMoreUrl}" class="event-card-button">Register / Info</a>
                              </div>
                          </div>
                        `;
                        carouselWrapper.appendChild(card);
                    });

                    // Add the "View All Events" card at the end
                    const viewAllCard = document.createElement('a');
                    viewAllCard.className = 'injected-event-card view-all-card';
                    viewAllCard.href = 'https://www.jewishtricities.com/templates/articlecco_cdo/aid/7425496/jewish/Upcoming-Events.htm';
                    viewAllCard.innerHTML = `
                      <div class="view-all-content">
                        <h3>View All</h3>
                        <p>Upcoming Events</p>
                        <span class="view-all-arrow">→</span>
                      </div>
                    `;
                    carouselWrapper.appendChild(viewAllCard);

                    carouselContainer.appendChild(carouselWrapper);
                    eventsSection.appendChild(carouselContainer);

                    const swipeHint = document.createElement('div');
                    swipeHint.className = 'mobile-swipe-hint';
                    swipeHint.innerHTML = '<span>Swipe for more events</span> <span class="arrow">→</span>';
                    eventsSection.appendChild(swipeHint);

                    if (featuredEvents.length > 1) {
                        const prevButton = document.createElement('button');
                        prevButton.className = 'events-carousel-arrow prev';
                        prevButton.type = 'button';
                        prevButton.setAttribute('aria-label', 'Previous events');
                        prevButton.innerHTML = '❮';

                        const nextButton = document.createElement('button');
                        nextButton.className = 'events-carousel-arrow next';
                        nextButton.type = 'button';
                        nextButton.setAttribute('aria-label', 'Next events');
                        nextButton.innerHTML = '❯';

                        carouselContainer.appendChild(prevButton);
                        carouselContainer.appendChild(nextButton);

                        let currentIndex = 0;
                        const gap = 30;
                        const totalItems = carouselWrapper.children.length;

                        // Number of cards fully visible right now (3 on desktop, 2 on tablet)
                        const fullyVisible = () => {
                            const cardWidth = carouselWrapper.children[0].offsetWidth;
                            return Math.max(1, Math.floor((carouselContainer.clientWidth + gap) / (cardWidth + gap)));
                        };

                        const updateCarousel = () => {
                            if (carouselWrapper.children.length === 0) return;
                            const cardWidth = carouselWrapper.children[0].offsetWidth;
                            const maxIndex = Math.max(0, totalItems - fullyVisible());
                            if (currentIndex > maxIndex) currentIndex = maxIndex;

                            carouselWrapper.style.transform = `translateX(-${(cardWidth + gap) * currentIndex}px)`;

                            prevButton.disabled = currentIndex === 0;
                            nextButton.disabled = currentIndex >= maxIndex;
                        };

                        prevButton.addEventListener('click', () => {
                            if (currentIndex > 0) {
                                currentIndex--;
                                updateCarousel();
                            }
                        });

                        nextButton.addEventListener('click', () => {
                            if (currentIndex < totalItems - fullyVisible()) {
                                currentIndex++;
                                updateCarousel();
                            }
                        });

                        const mobileNav = document.createElement('div');
                        mobileNav.className = 'tc-mobile-event-nav';

                        const mobileButtons = [prevButton, nextButton].map((desktopButton, index) => {
                            const button = desktopButton.cloneNode(true);
                            button.removeAttribute('class');
                            button.addEventListener('click', () => {
                                const gap = parseFloat(getComputedStyle(carouselWrapper).columnGap) || 0;
                                const step = carouselWrapper.firstElementChild.offsetWidth + gap;
                                const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
                                carouselContainer.scrollBy({ left: (index === 0 ? -1 : 1) * step, behavior });
                            });
                            mobileNav.appendChild(button);
                            return button;
                        });

                        const updateMobileButtons = () => {
                            mobileButtons[0].disabled = carouselContainer.scrollLeft < 2;
                            mobileButtons[1].disabled = carouselContainer.scrollLeft + carouselContainer.clientWidth >= carouselContainer.scrollWidth - 2;
                        };

                        carouselContainer.addEventListener('scroll', updateMobileButtons, { passive: true });
                        window.addEventListener('resize', updateMobileButtons);
                        eventsSection.appendChild(mobileNav);
                        window.requestAnimationFrame(updateMobileButtons);
                        window.requestAnimationFrame(updateCarousel);
                        window.addEventListener('resize', updateCarousel);
                    }

                    // Insert Widget Logic
                    hero.after(eventsSection);
                });
            };

            const injectCSS = () => {
                const style = document.createElement('style');
                style.textContent = `
                    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Montserrat:wght@500;600;700;800&display=swap');

                    #injected-upcoming-events-section {
                        --tc-green: #578A45;
                        --tc-green-dark: #315F3C;
                        --tc-teal: #178F9F;
                        --tc-teal-dark: #0E6E7B;
                        --tc-aqua: #4CBECE;
                        --tc-ivory: #FBFAF6;
                        --tc-soft-gray: #F3F5F3;
                        --tc-white: #FFFFFF;
                        --tc-text: #293633;
                        --tc-muted: #65706D;
                        --tc-border: #D9E5E0;
                    }

                    .injected-featured-events-section {
                        padding: 80px 20px;
                        background-color: var(--tc-soft-gray);
                        font-family: 'Inter', sans-serif;
                        box-sizing: border-box;
                    }

                    .injected-featured-events-header {
                        text-align: center;
                        margin-bottom: 50px;
                        max-width: 800px;
                        margin-left: auto;
                        margin-right: auto;
                    }

                    /* HEADER: Teal */
                    .injected-featured-events-header h2 {
                        font-family: 'Montserrat', sans-serif;
                        font-size: 42px;
                        font-weight: 800;
                        color: var(--tc-teal);
                        letter-spacing: -1px;
                        margin-bottom: 10px;
                        position: relative;
                        display: inline-block;
                    }

                    /* Subtle underline decoration */
                    .injected-featured-events-header h2:after {
                        content: '';
                        display: block;
                        width: 60px;
                        height: 4px;
                        background: var(--tc-green);
                        margin: 15px auto 0;
                        border-radius: 2px;
                    }

                    .injected-events-carousel-container { position: relative; max-width: 1200px; margin: 0 auto; overflow: hidden; padding: 20px 0 40px 0; }
                    .injected-events-carousel-wrapper { display: flex; gap: 30px; transition: transform 0.5s cubic-bezier(0.25, 1, 0.5, 1); }

                    /* MODERN CARD STYLING — 3.5 cards visible on desktop (3 full + 3 gaps + half card) */
                    .injected-event-card {
                        flex: 0 0 calc((100% - 90px) / 3.5);
                        background: var(--tc-white);
                        border-radius: 16px;
                        overflow: hidden;
                        box-shadow: 0 10px 40px -10px rgba(14, 110, 123, 0.15); /* Subtle Teal Shadow */
                        box-sizing: border-box;
                        display: flex;
                        flex-direction: column;
                        border: 1px solid var(--tc-border);
                        transition: transform 0.3s ease, box-shadow 0.3s ease;
                    }

                    .injected-event-card:hover {
                        transform: translateY(-8px);
                        box-shadow: 0 20px 50px -10px rgba(14, 110, 123, 0.25);
                    }

                    /* IMAGE AREA */
                    .event-card-image {
                        position: relative;
                        height: 220px;
                        overflow: hidden;
                        background-color: var(--tc-soft-gray);
                    }

                    .event-card-image img {
                        width: 100%;
                        height: 100%;
                        object-fit: cover;
                        display: block;
                        transition: transform 0.5s ease;
                    }

                    .injected-event-card:hover .event-card-image img {
                        transform: scale(1.05);
                    }

                    /* BODY CONTENT */
                    .event-card-body { padding: 25px; flex-grow: 1; display: flex; flex-direction: column; }

                    /* DATE: Teal Dark */
                    .event-meta-date {
                        font-family: 'Inter', sans-serif;
                        color: var(--tc-teal-dark);
                        font-weight: 600;
                        font-size: 13px;
                        letter-spacing: 1px;
                        margin-bottom: 8px;
                    }

                    /* TITLE: Teal */
                    .event-title {
                        margin: 0 0 12px;
                        line-height: 1.3;
                        height: 52px; /* Fixed height for 2 lines */
                        overflow: hidden;
                    }

                    .event-title a {
                        font-family: 'Montserrat', sans-serif;
                        font-size: 18px;
                        font-weight: 700;
                        color: var(--tc-teal);
                        text-decoration: none;
                        transition: color 0.2s;
                    }

                    .event-title a:hover {
                        color: var(--tc-teal-dark);
                    }

                    .event-description-content {
                        font-size: 14px;
                        color: var(--tc-muted);
                        line-height: 1.6;
                        margin: 0 0 25px;
                        flex-grow: 1;
                        max-height: 80px; /* Limit description height */
                        overflow: hidden;
                        display: -webkit-box;
                        -webkit-line-clamp: 3;
                        -webkit-box-orient: vertical;
                    }
                    .event-description-content p { margin: 0; }

                    /* PRIMARY BUTTON: Teal Background */
                    .event-card-buttons-container { margin-top: auto; }

                    .event-card-button {
                        display: block;
                        width: 100%;
                        background-color: var(--tc-teal);
                        color: var(--tc-white);
                        padding: 12px 20px;
                        border-radius: 8px;
                        text-decoration: none;
                        font-weight: 600;
                        transition: all 0.2s;
                        font-size: 14px;
                        text-align: center;
                        border: 2px solid var(--tc-teal);
                        box-sizing: border-box;
                    }
                    .event-card-button:hover {
                        background-color: var(--tc-teal-dark);
                        border-color: var(--tc-teal-dark);
                        color: var(--tc-white);
                        text-decoration: none;
                    }

                    /* VIEW ALL CARD */
                    .view-all-card {
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        text-align: center;
                        text-decoration: none;
                        background-color: var(--tc-white);
                        border: 2px dashed var(--tc-green); /* Green Dashed Border */
                    }
                    .view-all-card:hover {
                         background-color: var(--tc-ivory);
                         border-color: var(--tc-teal-dark);
                    }

                    .view-all-card .view-all-content h3 {
                        font-family: 'Montserrat', sans-serif;
                        font-size: 22px;
                        font-weight: 700;
                        color: var(--tc-teal-dark);
                        margin: 0 0 5px;
                        text-transform: uppercase;
                    }
                    .view-all-card .view-all-content p { font-size: 15px; color: var(--tc-muted); margin: 0 0 15px; }
                    .view-all-card .view-all-arrow { font-size: 32px; font-weight: bold; color: var(--tc-green); transition: transform 0.3s; display: inline-block; }
                    .view-all-card:hover .view-all-arrow { transform: translateX(5px); color: var(--tc-teal-dark); }

                    /* ARROWS */
                    .events-carousel-arrow {
                        position: absolute; top: 50%; transform: translateY(-50%);
                        background-color: var(--tc-white);
                        border: 1px solid var(--tc-border);
                        border-radius: 50%;
                        width: 48px; height: 48px;
                        box-shadow: 0 5px 15px rgba(0,0,0,0.1);
                        cursor: pointer;
                        display: flex; align-items: center; justify-content: center;
                        font-size: 18px; color: var(--tc-teal);
                        z-index: 10; transition: all 0.2s;
                    }
                    .events-carousel-arrow:hover { background-color: var(--tc-teal); color: var(--tc-white); }
                    .events-carousel-arrow:disabled { opacity: 0.35; cursor: default; }
                    .events-carousel-arrow:disabled:hover { background-color: var(--tc-white); color: var(--tc-teal); }
                    .events-carousel-arrow.prev { left: 0px; }
                    .events-carousel-arrow.next { right: 0px; }

                    .mobile-swipe-hint { display: none; text-align: center; margin-top: 10px; font-family: 'Inter', sans-serif; color: var(--tc-muted); font-size: 13px; align-items: center; justify-content: center; gap: 8px; }

                    .tc-mobile-event-nav { display: none; }

                    @media (max-width: 600px) {
                      .tc-mobile-event-nav { display: flex; justify-content: center; gap: 12px; margin-top: 12px; }
                      .tc-mobile-event-nav button { width: 44px; height: 44px; border-radius: 50%; background: #fff; color: var(--tc-teal-dark); border: 1px solid var(--tc-border); font-size: 18px; }
                      .tc-mobile-event-nav button:disabled { opacity: .4; }
                    }

                    @media (max-width: 1250px) {
                      .events-carousel-arrow.prev { left: 10px; }
                      .events-carousel-arrow.next { right: 10px; }
                    }
                    @media (max-width: 900px) {
                      /* 2.5 cards visible on tablet (2 full + 2 gaps + half card) */
                      .injected-event-card { flex-basis: calc((100% - 60px) / 2.5); }
                    }
                    @media (max-width: 600px) {
                      .injected-featured-events-header h2 { font-size: 28px; }
                      .injected-events-carousel-container { overflow-x: auto; scroll-snap-type: x mandatory; -webkit-overflow-scrolling: touch; scrollbar-width: none; -ms-overflow-style: none; padding: 0 20px 20px 20px; margin: 0 -20px; }
                      .injected-events-carousel-container::-webkit-scrollbar { display: none; }
                      .injected-events-carousel-wrapper { width: max-content; transform: none !important; padding-right: 20px; gap: 15px; }
                      /* 1.5 cards visible on mobile (container is 100vw, 20px left padding, 15px gap) */
                      .injected-event-card { flex-basis: calc((100vw - 35px) / 1.5); scroll-snap-align: start; box-shadow: 0 5px 15px rgba(0,0,0,0.1); }
                      .events-carousel-arrow { display: none; }
                      .mobile-swipe-hint { display: flex; }
                    }
                `;
                document.head.appendChild(style);
            };

            // Wait for the DOM to be ready before running the script
            if (document.readyState === 'complete' || document.readyState === 'interactive') {
                runTransformation();
            } else {
                window.addEventListener('DOMContentLoaded', runTransformation);
            }

            injectCSS();

        })();
    }
