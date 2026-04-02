const express = require('express');
const path = require('path');
const puppeteer = require('puppeteer');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, 'public')));
app.use('/logolar', express.static(path.join(__dirname, 'logolar')));
app.use(express.json({ limit: '100mb' }));

app.post('/api/pdf-olustur', async (req, res) => {
    const data = req.body;

    try {
        const puppeteerExecutablePath = process.env.PUPPETEER_EXECUTABLE_PATH || puppeteer.executablePath();
        const browser = await puppeteer.launch({
            headless: "new",
            executablePath: puppeteerExecutablePath,
            args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
        });
        const page = await browser.newPage();

        await page.setDefaultNavigationTimeout(0);
        await page.setDefaultTimeout(0);

        const formatText = (text) => text ? text.replace(/\n/g, '<br>') : '';

        let visualContent = ``;
        let visualAreaStyle = `background: rgba(247, 250, 252, 0.8); border: 6px dashed #718096; border-radius: 20px;`;

        if (data.gorseller && data.gorseller.length > 0) {
            visualAreaStyle = `background: transparent; border: none;`;

            const imgCount = data.gorseller.length;
            let gridCss = '';
            if (imgCount === 1) {
                gridCss = 'grid-template-columns: 1fr; grid-template-rows: 1fr;';
            } else if (imgCount === 2) {
                gridCss = 'grid-template-columns: 1fr 1fr; grid-template-rows: 1fr;';
            } else {
                gridCss = 'grid-template-columns: 1fr 1fr; grid-template-rows: 1fr 1fr;';
            }

            visualContent = `<div style="display: grid; ${gridCss} gap: 1.5cm; width: 100%; height: 100%;">
                ${data.gorseller.map(img => `<div style="width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; overflow: hidden;"><img src="${img}" style="max-width: 100%; max-height: 100%; object-fit: contain; border-radius: 20px; box-shadow: 0 0.5cm 1.5cm rgba(0,0,0,0.15);"></div>`).join('')}
            </div>`;
        } else {
            visualAreaStyle = `background: transparent; border: none;`;
        }

        const pdfHtml = `
        <!DOCTYPE html>
        <html lang="tr">
        <head>
        <meta charset="UTF-8">
        <style>
            @page { size: 170cm 80cm; margin: 0; }
            body { 
                margin: 0; padding: 0; 
                font-family: 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; 
                background-color: #f8fafc;
                background-image: url("data:image/svg+xml,%3Csvg width='300' height='300' xmlns='http://www.w3.org/2000/svg'%3E%3Cg stroke='%231a365d' fill='none' stroke-width='2' stroke-opacity='0.08'%3E%3Cg transform='translate(40, 40) scale(0.8)'%3E%3Cellipse cx='50' cy='50' rx='40' ry='15' transform='rotate(30 50 50)'/%3E%3Cellipse cx='50' cy='50' rx='40' ry='15' transform='rotate(90 50 50)'/%3E%3Cellipse cx='50' cy='50' rx='40' ry='15' transform='rotate(150 50 50)'/%3E%3Ccircle cx='50' cy='50' r='6' fill='%231a365d' fill-opacity='0.08'/%3E%3C/g%3E%3Cg transform='translate(180, 50) scale(0.8)'%3E%3Cline x1='20' y1='20' x2='50' y2='50'/%3E%3Cline x1='50' y1='50' x2='90' y2='40'/%3E%3Cline x1='50' y1='50' x2='60' y2='90'/%3E%3Ccircle cx='20' cy='20' r='8' fill='%231a365d' fill-opacity='0.08'/%3E%3Ccircle cx='50' cy='50' r='10' fill='%231a365d' fill-opacity='0.08'/%3E%3Ccircle cx='90' cy='40' r='8' fill='%231a365d' fill-opacity='0.08'/%3E%3Ccircle cx='60' cy='90' r='8' fill='%231a365d' fill-opacity='0.08'/%3E%3C/g%3E%3Cg transform='translate(100, 180) scale(0.6)'%3E%3Cpath d='M0 0 Q 30 30 0 60 Q -30 90 0 120' /%3E%3Cpath d='M40 0 Q 10 30 40 60 Q 70 90 40 120' /%3E%3Cline x1='10' y1='15' x2='30' y2='15'/%3E%3Cline x1='-5' y1='30' x2='45' y2='30'/%3E%3Cline x1='-10' y1='45' x2='50' y2='45'/%3E%3Cline x1='0' y1='60' x2='40' y2='60'/%3E%3Cline x1='15' y1='75' x2='25' y2='75'/%3E%3Cline x1='-5' y1='90' x2='45' y2='90'/%3E%3Cline x1='10' y1='105' x2='30' y2='105'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E");
                width: 170cm; height: 80cm; 
                display: flex; box-sizing: border-box; 
                color: #000000;
                overflow: hidden;
            }
            .panel { 
                height: 80cm; padding: 2.5cm; box-sizing: border-box; 
                display: flex; flex-direction: column; 
                overflow: hidden;
            }
            .panel-left, .panel-right { width: 50cm; background: rgba(255, 255, 255, 0.95); box-shadow: 0 0 2cm rgba(0,0,0,0.08); }
            .panel-center { 
                width: 70cm; background: rgba(240, 244, 248, 0.95); 
                border-left: 8px solid #1a365d; border-right: 8px solid #1a365d; 
                padding: 2.5cm 3.5cm; box-shadow: inset 0 0 3cm rgba(0,0,0,0.08);
                display: flex; flex-direction: column;
            }
            
            .header-box { 
                display: flex; align-items: center; justify-content: space-between;
                margin-bottom: 1cm; padding: 1.2cm;
                background: #ffffff; border-radius: 20px;
                box-shadow: 0 0.5cm 1.5cm rgba(0,0,0,0.15);
                border-top: 15px solid #e53e3e; flex-shrink: 0;
            }
            .header-text { flex: 1; text-align: center; padding: 0 1cm; }
            .header-box h2 { font-size: 65pt; margin: 0 0 10px 0; font-weight: 900; color: #0a2342; letter-spacing: 2px; line-height: 1.1; }
            .header-box p { font-size: 52pt; margin: 0; font-weight: 900; color: #d32f2f; letter-spacing: 2px; }
            .logo-container { width: 7.5cm; height: 7.5cm; display: flex; justify-content: center; align-items: center; flex-shrink: 0; }
            .logo-container img { max-width: 100%; max-height: 100%; object-fit: contain; }
            
            .title-box { 
                text-align: center; margin-bottom: 1cm; padding: 1.5cm; 
                background: linear-gradient(135deg, #0a2342 0%, #1a365d 100%); 
                color: #ffffff; border-radius: 20px; 
                box-shadow: 0 1cm 2cm rgba(10,35,66,0.4);
                display: flex; align-items: center; justify-content: center; min-height: 4.5cm;
                border-bottom: 12px solid #e53e3e; flex-shrink: 0;
            }
            .title-box h1 { font-size: 50pt; margin: 0; text-transform: uppercase; font-weight: 900; line-height: 1.2; text-shadow: 0 4px 10px rgba(0,0,0,0.4); }
            
            .info-grid { 
                display: flex; justify-content: space-between; margin-bottom: 1cm; 
                background: #ffffff; padding: 1.2cm; border-radius: 15px; 
                box-shadow: 0 0.5cm 1cm rgba(0,0,0,0.08); border-left: 10px solid #e53e3e; flex-shrink: 0;
            }
            .info-item { flex: 1; text-align: center; border-right: 3px dashed #cbd5e0; }
            .info-item:last-child { border-right: none; }
            .info-item strong { display: block; font-size: 35px; color: #000000; text-transform: uppercase; margin-bottom: 10px; font-weight: 900; letter-spacing: 1px; }
            .info-item span { font-size: 45px; color: #0a2342; font-weight: 900; }

            .section { 
                background: #ffffff; margin-bottom: 1.2cm; padding: 0; padding-bottom: 1.5cm; 
                border-radius: 20px; box-shadow: 0 0.5cm 1.5cm rgba(0,0,0,0.06); flex-shrink: 0; overflow: hidden;
            }
            .section h3 { 
                background: linear-gradient(90deg, #0a2342 0%, #1a365d 100%);
                color: #ffffff; font-size: 55px; margin: 0 0 1cm 0; padding: 1.2cm 1.5cm; 
                border-bottom: 8px solid #e53e3e; text-transform: uppercase; font-weight: 900;
                display: flex; align-items: center; gap: 20px;
            }
            .section h3 svg { width: 60px; height: 60px; flex-shrink: 0; }
            .section p { 
                padding: 0 1.5cm; font-size: 30pt; margin: 0; white-space: pre-wrap; 
                word-wrap: break-word; line-height: 1.5; color: #000000; text-align: justify; font-weight: bold;
            }

            .visual-area { 
                ${visualAreaStyle}
                display: flex; align-items: center; justify-content: center; 
                flex-direction: column; flex: 1 1 0; min-height: 0; 
                overflow: hidden; position: relative; z-index: 1; margin: 0 1.5cm;
            }

            .team-box { 
                background: linear-gradient(135deg, #1a202c 0%, #2d3748 100%); 
                color: #ffffff; padding: 2cm; border-radius: 20px; 
                margin-top: auto; flex-shrink: 0; text-align: center;
                box-shadow: 0 1cm 2cm rgba(0,0,0,0.3);
                border-bottom: 10px solid #ecc94b;
            }
            .team-box .team-title { font-size: 45px; color: #cbd5e0; text-transform: uppercase; font-weight: 900; display: block; margin-bottom: 15px; letter-spacing: 2px; }
            .team-box .team-names { font-size: 60px; font-weight: 900; display: block; line-height: 1.3; margin-bottom: 20px; color: #ffffff; }
            .team-box .advisor { font-size: 50px; color: #ecc94b; font-weight: 900; display: block; }
        </style>
        </head>
        <body>
            <div class="panel panel-left">
                <div class="section">
                    <h3><svg class="h-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg> Özet</h3>
                    <p>${formatText(data.ozet)}</p>
                </div>
                
                <div class="section">
                    <h3><svg class="h-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><circle cx="12" cy="12" r="6"></circle><circle cx="12" cy="12" r="2"></circle></svg> Amaç</h3>
                    <p>${formatText(data.amac)}</p>
                </div>
                
                <div class="section">
                    <h3><svg class="h-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg> Yöntem</h3>
                    <p>${formatText(data.yontem)}</p>
                </div>
            </div>
            
            <div class="panel panel-center">
                <div class="header-box">
                    <div class="logo-container">
                        ${data.logoLeft ? `<img src="${data.logoLeft}">` : ''}
                    </div>
                    <div class="header-text">
                        <h2>${formatText(data.kurum) || 'KURUM ADI'}</h2>
                        <p>TÜBİTAK 4006 BİLİM FUARI</p>
                    </div>
                    <div class="logo-container">
                        ${data.logoRight ? `<img src="${data.logoRight}">` : ''}
                    </div>
                </div>

                <div class="title-box">
                    <h1>${formatText(data.baslik) || 'PROJE BAŞLIĞI'}</h1>
                </div>
                
                <div class="info-grid">
                    <div class="info-item">
                        <strong>Proje Türü</strong>
                        <span>${data.turu || '-'}</span>
                    </div>
                    <div class="info-item">
                        <strong>Ana Alanı</strong>
                        <span>${data.alani || '-'}</span>
                    </div>
                    <div class="info-item">
                        <strong>Tematik Konusu</strong>
                        <span>${data.tematik || '-'}</span>
                    </div>
                </div>

                <div style="display: flex; gap: 1cm; margin-bottom: 1cm; flex-shrink: 0;">
                    <div class="section" style="flex: 1; margin-bottom: 0;">
                        <h3><svg class="h-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><line x1="12" y1="17" x2="12.01" y2="17"></line></svg> Problem / Araştırma Sorusu</h3>
                        <p>${formatText(data.problem)}</p>
                    </div>
                    <div class="section" style="flex: 1; margin-bottom: 0;">
                        <h3><svg class="h-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6"></path><path d="M10 22h4"></path><path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 12 3a4.65 4.65 0 0 0-4.5 4.5c0 1.14.6 2.02 1.41 2.5.76.76 1.23 1.52 1.41 2.5"></path></svg> Hipotez</h3>
                        <p>${formatText(data.hipotez)}</p>
                    </div>
                </div>

                <div class="section" style="flex: 1 1 0; min-height: 0; display:flex; flex-direction:column; margin-bottom: 0; overflow: hidden;">
                    <h3><svg class="h-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg> Bulgular ve Görseller</h3>
                    ${data.bulgular ? `<div style="flex-shrink: 0; position: relative; z-index: 2; margin-bottom: 1cm; padding: 0 1.5cm;"><p style="margin: 0; padding: 0;">${formatText(data.bulgular)}</p></div>` : ''}
                    <div class="visual-area">
                        ${visualContent}
                    </div>
                </div>
            </div>
            
            <div class="panel panel-right">
                <div class="section">
                    <h3><svg class="h-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg> Sonuç ve Tartışma</h3>
                    <p>${formatText(data.sonuc)}</p>
                </div>
                
                <div class="section">
                    <h3><svg class="h-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg> Kaynaklar</h3>
                    <p>${formatText(data.kaynaklar)}</p>
                </div>
                
                <div class="team-box">
                    <span class="team-title">Proje Ekibi</span>
                    <span class="team-names">${data.ekip || '-'}</span>
                    <span class="advisor">Danışman Öğretmen: ${data.danisman || '-'}</span>
                </div>
            </div>
        </body>
        </html>
        `;

        await page.setContent(pdfHtml, { waitUntil: 'load', timeout: 0 });

        const pdfBuffer = await page.pdf({
            width: '170cm',
            height: '80cm',
            printBackground: true,
            pageRanges: '1',
            preferCSSPageSize: true,
            timeout: 0
        });

        await browser.close();

        res.set({
            'Content-Type': 'application/pdf',
            'Content-Disposition': 'attachment; filename="4006-poster.pdf"',
            'Content-Length': pdfBuffer.length
        });
        res.end(pdfBuffer);

    } catch (error) {
        console.error(error);
        res.status(500).send("Hata: " + error.message);
    }
});

app.listen(PORT, () => {
    console.log(`http://localhost:${PORT}`);
});