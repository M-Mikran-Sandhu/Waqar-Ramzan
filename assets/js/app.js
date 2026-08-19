/* Portfolio logic for index.html.
   Loaded as a plain script in the browser (works over file://) and required
   directly by the unit tests in Node. */
(function (root, factory) {
    if (typeof module === 'object' && module.exports) {
        module.exports = factory();
    } else {
        const api = factory();
        root.PortfolioApp = api;
        root.generatePDF = api.generatePDF;
        root.document.addEventListener('DOMContentLoaded', api.initPortfolio);
    }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
    const MAX_PROFICIENCY = 5;
    const PDF_MARGIN_MM = 20;
    const SCROLL_OFFSET_PX = 70;
    const RENDER_DELAY_MS = 500;
    const SUCCESS_RESET_MS = 2000;
    const ERROR_RESET_MS = 3000;

    const resumeData = {
        "personal": {
            "name": "Waqar Ramzan",
            "phone": "0333 8232314",
            "email": "ramzanwaqar178@gmail.com",
            "location": "Lahore, Pakistan",
            "summary": "Highly motivated and detail-oriented professional with a strong willingness to learn and grow in the industry. Possessing excellent communication, teamwork, and problem-solving skills, adaptable, and eager to take on new challenges. Proven commitment to delivering high-quality results. Seeking an opportunity to contribute and develop skills in a dynamic work environment."
        },
        "languages": [
            {"name": "English", "proficiency": 4},
            {"name": "Arabic", "proficiency": 3},
            {"name": "Urdu", "proficiency": 5},
            {"name": "Punjabi", "proficiency": 5}
        ],
        "skills": [
            {"name": "Business Development", "proficiency": 5},
            {"name": "Sales & Marketing", "proficiency": 5},
            {"name": "Client Relationship Management", "proficiency": 5},
            {"name": "Team Leadership", "proficiency": 4},
            {"name": "Market Research & Analysis", "proficiency": 4},
            {"name": "Communication", "proficiency": 5},
            {"name": "Problem Solving", "proficiency": 4},
            {"name": "MS Office", "proficiency": 4}
        ],
        "experience": [
            {
                "position": "Business Development Executive",
                "company": "Trucking Dispatch Services",
                "location": "Remote",
                "period": "April 2025 – Present",
                "responsibilities": [
                    "Acquire new carrier clients by proactively identifying and engaging owner-operators and trucking companies seeking dispatch services to maximize earnings.",
                    "Collaborate with dispatch teams to ensure seamless onboarding of new carriers and efficient transition to daily load assignment.",
                    "Provide initial consultation and needs assessment to understand carrier preferences, equipment capabilities (e.g., 26' box trucks, 40' hotshots, 53' flatbeds), and desired operating regions.",
                    "Develop and maintain strong relationships with carrier clients through regular check-ins and performance reviews.",
                    "Monitor market trends and competitor activities to identify new business opportunities."
                ]
            },
            {
                "position": "Assistant Manager",
                "company": "Master Ballpoint Pen Industries (pvt.) Limited",
                "location": "Gujranwala",
                "period": "November 2022 – January 2023",
                "responsibilities": [
                    "Assisted in overseeing daily operations, ensuring efficiency and productivity.",
                    "Managed and supervised staff, providing training and performance feedback.",
                    "Handled customer inquiries and resolved issues to maintain satisfaction.",
                    "Assisted with inventory management and sales strategies.",
                    "Coordinated with senior management to implement company policies and goals."
                ]
            },
            {
                "position": "Consultant",
                "company": "KQ Consultant",
                "location": "Gujranwala",
                "period": "February 2023 – June 2023",
                "responsibilities": [
                    "Provided expert advice to clients on business strategies and operations.",
                    "Conducted market research and analysis to identify growth opportunities.",
                    "Developed and implemented business improvement plans.",
                    "Facilitated training sessions and workshops for client teams.",
                    "Monitored and reported on the effectiveness of implemented strategies."
                ]
            }
        ],
        "education": [
            {
                "degree": "Bachelor of Business Administration (BBA)",
                "institution": "Superior University, Lahore",
                "period": "March 2019 – October 2022"
            },
            {
                "degree": "Intermediate in Commerce (I.Com)",
                "institution": "Gift College, Gujranwala",
                "period": "March 2016 – March 2018"
            },
            {
                "degree": "Matriculation",
                "institution": "The Educators, Gujranwala",
                "period": "March 2005 – March 2015"
            }
        ]
    };

    function renderStars(count) {
        let starsHTML = '';
        for (let i = 0; i < MAX_PROFICIENCY; i++) {
            starsHTML += `<span class="${i < count ? 'star filled' : 'star'}">★</span>`;
        }
        return starsHTML;
    }

    function proficiencyPercent(proficiency) {
        const clamped = Math.min(Math.max(proficiency || 0, 0), MAX_PROFICIENCY);
        return (clamped / MAX_PROFICIENCY) * 100;
    }

    function skillItemHTML(item) {
        return `
                    <div class="skill-item">
                        <div class="skill-info">
                            <span class="skill-name">${item.name}</span>
                            <span class="skill-rating">${renderStars(item.proficiency)}</span>
                        </div>
                        <div class="skill-bar">
                            <div class="skill-progress" style="width: ${proficiencyPercent(item.proficiency)}%"></div>
                        </div>
                    </div>
                `;
    }

    function experienceCardHTML(exp) {
        const responsibilitiesHTML = exp.responsibilities
            .map(resp => `<li>${resp}</li>`)
            .join('');

        return `
                    <div class="experience-card">
                        <div class="experience-header">
                            <div>
                                <h3 class="experience-title">${exp.position}</h3>
                                <p class="experience-company">${exp.company}</p>
                            </div>
                            <div>
                                <p class="experience-period"><i class="far fa-calendar-alt"></i> ${exp.period}</p>
                                <p class="experience-location"><i class="fas fa-map-marker-alt"></i> ${exp.location}</p>
                            </div>
                        </div>
                        <div class="experience-body">
                            <ul class="experience-responsibilities">
                                ${responsibilitiesHTML}
                            </ul>
                        </div>
                    </div>
                `;
    }

    function educationCardHTML(edu) {
        return `
                    <div class="education-card">
                        <div class="education-icon"><i class="fas fa-graduation-cap"></i></div>
                        <div class="education-details">
                            <h3 class="education-degree">${edu.degree}</h3>
                            <p class="education-institution">${edu.institution}</p>
                            <p class="education-period"><i class="far fa-calendar-alt"></i> ${edu.period}</p>
                        </div>
                    </div>
                `;
    }

    function renderInto(containerId, items, template) {
        const container = document.getElementById(containerId);
        if (!container) {
            return null;
        }
        container.innerHTML = items.map(template).join('');
        return container;
    }

    function populateSkills(data) {
        const source = data || resumeData;
        renderInto('professional-skills', source.skills, skillItemHTML);
        renderInto('language-skills', source.languages, skillItemHTML);
    }

    function populateExperience(data) {
        const source = data || resumeData;
        renderInto('experience-content', source.experience, experienceCardHTML);
    }

    function populateEducation(data) {
        const source = data || resumeData;
        renderInto('education-content', source.education, educationCardHTML);
    }

    /* Scales the captured canvas to fit an A4 page while preserving aspect ratio. */
    function computePdfImageLayout(canvasWidth, canvasHeight, pdfWidth, pdfHeight, margin) {
        const usedMargin = margin === undefined ? PDF_MARGIN_MM : margin;
        const imgRatio = canvasWidth / canvasHeight;
        const pdfRatio = pdfWidth / pdfHeight;

        let imgWidth, imgHeight;
        if (imgRatio > pdfRatio) {
            imgWidth = pdfWidth - usedMargin;
            imgHeight = imgWidth / imgRatio;
        } else {
            imgHeight = pdfHeight - usedMargin;
            imgWidth = imgHeight * imgRatio;
        }

        return {
            imgWidth,
            imgHeight,
            x: (pdfWidth - imgWidth) / 2,
            y: (pdfHeight - imgHeight) / 2
        };
    }

    function setDownloadButtonsState(state) {
        const buttons = document.querySelectorAll('.download-btn');
        buttons.forEach(btn => {
            btn.innerHTML = state.html;
            btn.disabled = state.disabled;
            if (state.addClass) {
                btn.classList.add(state.addClass);
            }
            if (state.removeClass) {
                btn.classList.remove(state.removeClass);
            }
        });
        return buttons;
    }

    const BUTTON_STATES = {
        loading: {html: '<i class="fas fa-spinner fa-spin"></i> Generating PDF...', disabled: true},
        success: {html: '<i class="fas fa-check"></i> Download Complete!', disabled: true, addClass: 'success'},
        error: {html: '<i class="fas fa-exclamation-triangle"></i> Error! Try Again', disabled: false, addClass: 'error'},
        idleAfterSuccess: {html: '<i class="fas fa-download"></i> Download Resume', disabled: false, removeClass: 'success'},
        idleAfterError: {html: '<i class="fas fa-download"></i> Download Resume', disabled: false, removeClass: 'error'}
    };

    async function generatePDF() {
        try {
            setDownloadButtonsState(BUTTON_STATES.loading);

            const { jsPDF } = window.jspdf;
            const input = document.getElementById('resume-content');

            window.scrollTo(0, 0);
            await new Promise(resolve => setTimeout(resolve, RENDER_DELAY_MS));

            const canvas = await html2canvas(input, {
                scale: 2,
                useCORS: true,
                logging: false,
                backgroundColor: '#ffffff',
                allowTaint: true,
                scrollX: 0,
                scrollY: 0,
                windowWidth: input.scrollWidth,
                windowHeight: input.scrollHeight
            });

            const pdf = new jsPDF('p', 'mm', 'a4');
            const layout = computePdfImageLayout(
                canvas.width,
                canvas.height,
                pdf.internal.pageSize.getWidth(),
                pdf.internal.pageSize.getHeight()
            );

            pdf.addImage(canvas, 'PNG', layout.x, layout.y, layout.imgWidth, layout.imgHeight);
            pdf.save('Waqar_Ramzan_Resume.pdf');

            setDownloadButtonsState(BUTTON_STATES.success);
            setTimeout(() => setDownloadButtonsState(BUTTON_STATES.idleAfterSuccess), SUCCESS_RESET_MS);
        } catch (error) {
            console.error('Error generating PDF:', error);
            setDownloadButtonsState(BUTTON_STATES.error);
            setTimeout(() => setDownloadButtonsState(BUTTON_STATES.idleAfterError), ERROR_RESET_MS);
        }
    }

    function setupMobileNav() {
        const mobileNavToggle = document.getElementById('mobile-nav-toggle');
        const mainNav = document.getElementById('main-nav');
        if (!mobileNavToggle || !mainNav) {
            return;
        }

        mobileNavToggle.addEventListener('click', function () {
            mainNav.classList.toggle('mobile-nav-open');
            mobileNavToggle.textContent = mainNav.classList.contains('mobile-nav-open') ? '✕' : '☰';
        });

        document.querySelectorAll('.nav-item a').forEach(link => {
            link.addEventListener('click', function () {
                mainNav.classList.remove('mobile-nav-open');
                mobileNavToggle.textContent = '☰';
            });
        });
    }

    function setupSmoothScrolling() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();

                const targetElement = document.querySelector(this.getAttribute('href'));
                if (targetElement) {
                    window.scrollTo({
                        top: targetElement.offsetTop - SCROLL_OFFSET_PX,
                        behavior: 'smooth'
                    });
                }
            });
        });
    }

    function setCurrentYear(now) {
        const yearElement = document.getElementById('current-year');
        if (!yearElement) {
            return null;
        }
        const year = (now || new Date()).getFullYear();
        yearElement.textContent = year;
        return year;
    }

    function initPortfolio() {
        setupMobileNav();
        setupSmoothScrolling();
        setCurrentYear();
        populateSkills();
        populateExperience();
        populateEducation();
    }

    return {
        MAX_PROFICIENCY,
        PDF_MARGIN_MM,
        SCROLL_OFFSET_PX,
        BUTTON_STATES,
        resumeData,
        renderStars,
        proficiencyPercent,
        skillItemHTML,
        experienceCardHTML,
        educationCardHTML,
        populateSkills,
        populateExperience,
        populateEducation,
        computePdfImageLayout,
        setDownloadButtonsState,
        setupMobileNav,
        setupSmoothScrolling,
        setCurrentYear,
        generatePDF,
        initPortfolio
    };
});
