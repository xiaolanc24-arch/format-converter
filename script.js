let currentConverter = '';
let selectedFiles = [];
let ffmpegInstance = null;

const converterConfig = {
    'image-to-pdf': {
        title: '图片转PDF',
        hint: '支持：JPG, PNG, GIF, BMP',
        accept: 'image/*',
        multiple: true
    },
    'pdf-to-image': {
        title: 'PDF转图片',
        hint: '支持：PDF',
        accept: '.pdf',
        multiple: false
    },
    'docx-to-text': {
        title: 'DOCX转文本',
        hint: '支持：DOCX',
        accept: '.docx',
        multiple: false
    },
    'excel-to-csv': {
        title: 'Excel转CSV',
        hint: '支持：XLSX, XLS',
        accept: '.xlsx,.xls',
        multiple: false
    },
    'csv-to-excel': {
        title: 'CSV转Excel',
        hint: '支持：CSV',
        accept: '.csv',
        multiple: false
    },
    'video-to-audio': {
        title: '视频转音频',
        hint: '支持：MP4, WebM, AVI',
        accept: 'video/*',
        multiple: false
    }
};

function openConverter(type) {
    currentConverter = type;
    const config = converterConfig[type];
    
    document.getElementById('modalTitle').textContent = config.title;
    document.getElementById('uploadHint').textContent = config.hint;
    
    const fileInput = document.getElementById('fileInput');
    fileInput.accept = config.accept;
    fileInput.multiple = config.multiple;
    
    resetConverter();
    document.getElementById('converterModal').classList.add('active');
}

function closeConverter() {
    document.getElementById('converterModal').classList.remove('active');
    resetConverter();
}

function resetConverter() {
    selectedFiles = [];
    document.getElementById('fileInput').value = '';
    document.getElementById('fileList').innerHTML = '';
    document.getElementById('uploadArea').style.display = 'block';
    document.getElementById('convertOptions').style.display = 'block';
    document.getElementById('progressArea').style.display = 'none';
    document.getElementById('resultArea').style.display = 'none';
    document.getElementById('convertBtn').disabled = true;
    document.getElementById('mergeOption').checked = false;
}

function handleFileSelect(event) {
    const files = Array.from(event.target.files);
    if (files.length === 0) return;
    
    const validFiles = files.filter(file => isValidFile(file));
    if (validFiles.length === 0) {
        alert('未选择有效文件');
        return;
    }
    
    selectedFiles = validFiles;
    renderFileList();
    document.getElementById('convertBtn').disabled = false;
}

function isValidFile(file) {
    const config = converterConfig[currentConverter];
    const accept = config.accept;
    
    if (accept === 'image/*') {
        return file.type.startsWith('image/');
    } else if (accept === 'video/*') {
        return file.type.startsWith('video/');
    } else {
        const extensions = accept.split(',');
        const fileName = file.name.toLowerCase();
        return extensions.some(ext => fileName.endsWith(ext.toLowerCase()));
    }
}

function renderFileList() {
    const fileList = document.getElementById('fileList');
    fileList.innerHTML = '';
    
    selectedFiles.forEach((file, index) => {
        const fileItem = document.createElement('div');
        fileItem.className = 'file-item';
        fileItem.innerHTML = `
            <div class="file-icon">
                <i class="fas ${getFileIcon(file.name)}"></i>
            </div>
            <div class="file-info">
                <div class="file-name">${file.name}</div>
                <div class="file-size">${formatFileSize(file.size)}</div>
            </div>
            <button class="remove-file" onclick="removeFile(${index})">
                <i class="fas fa-times"></i>
            </button>
        `;
        fileList.appendChild(fileItem);
    });
    
    document.getElementById('uploadArea').style.display = 'none';
}

function getFileIcon(fileName) {
    const ext = fileName.split('.').pop().toLowerCase();
    const icons = {
        'jpg': 'fa-file-image',
        'jpeg': 'fa-file-image',
        'png': 'fa-file-image',
        'gif': 'fa-file-image',
        'bmp': 'fa-file-image',
        'pdf': 'fa-file-pdf',
        'docx': 'fa-file-word',
        'doc': 'fa-file-word',
        'xlsx': 'fa-file-excel',
        'xls': 'fa-file-excel',
        'csv': 'fa-file-csv',
        'mp4': 'fa-file-video',
        'webm': 'fa-file-video',
        'avi': 'fa-file-video',
        'mov': 'fa-file-video'
    };
    return icons[ext] || 'fa-file';
}

function formatFileSize(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

function removeFile(index) {
    selectedFiles.splice(index, 1);
    if (selectedFiles.length === 0) {
        resetConverter();
    } else {
        renderFileList();
    }
}

function startConversion() {
    document.getElementById('convertOptions').style.display = 'none';
    document.getElementById('progressArea').style.display = 'block';
    document.getElementById('convertBtn').disabled = true;
    
    setProgress(0, '准备转换...');
    
    switch (currentConverter) {
        case 'image-to-pdf':
            convertImagesToPdf();
            break;
        case 'pdf-to-image':
            convertPdfToImages();
            break;
        case 'docx-to-text':
            convertDocxToText();
            break;
        case 'excel-to-csv':
            convertExcelToCsv();
            break;
        case 'csv-to-excel':
            convertCsvToExcel();
            break;
        case 'video-to-audio':
            convertVideoToAudio();
            break;
    }
}

function setProgress(percent, text) {
    document.getElementById('progressFill').style.width = percent + '%';
    document.getElementById('progressText').textContent = text;
}

function showResult(files) {
    document.getElementById('progressArea').style.display = 'none';
    document.getElementById('resultArea').style.display = 'block';
    
    const resultFiles = document.getElementById('resultFiles');
    resultFiles.innerHTML = '';
    
    files.forEach(file => {
        const resultFile = document.createElement('div');
        resultFile.className = 'result-file';
        resultFile.innerHTML = `
            <div class="result-file-icon">
                <i class="fas ${getFileIcon(file.name)}"></i>
            </div>
            <div class="result-file-info">
                <div class="result-file-name">${file.name}</div>
                <div class="result-file-size">${formatFileSize(file.size)}</div>
            </div>
            <button class="download-btn" onclick="downloadFile('${file.url}', '${file.name}')">
                下载
            </button>
        `;
        resultFiles.appendChild(resultFile);
    });
}

function downloadFile(url, name) {
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

async function convertImagesToPdf() {
    try {
        const { jsPDF } = window.jspdf;
        const merge = document.getElementById('mergeOption').checked;
        
        if (merge) {
            setProgress(10, '正在处理图片...');
            const pdf = new jsPDF();
            let currentPage = 0;
            
            for (let i = 0; i < selectedFiles.length; i++) {
                const file = selectedFiles[i];
                const imageUrl = URL.createObjectURL(file);
                
                await new Promise((resolve, reject) => {
                    const img = new Image();
                    img.onload = () => {
                        if (i > 0) pdf.addPage();
                        
                        const pdfWidth = pdf.internal.pageSize.getWidth();
                        const pdfHeight = pdf.internal.pageSize.getHeight();
                        const imgRatio = img.width / img.height;
                        let imgWidth = pdfWidth;
                        let imgHeight = pdfWidth / imgRatio;
                        
                        if (imgHeight > pdfHeight) {
                            imgHeight = pdfHeight;
                            imgWidth = pdfHeight * imgRatio;
                        }
                        
                        const x = (pdfWidth - imgWidth) / 2;
                        const y = (pdfHeight - imgHeight) / 2;
                        
                        pdf.addImage(img, 'JPEG', x, y, imgWidth, imgHeight);
                        URL.revokeObjectURL(imageUrl);
                        currentPage++;
                        setProgress(10 + (currentPage / selectedFiles.length) * 80, `处理第 ${currentPage}/${selectedFiles.length} 张图片`);
                        resolve();
                    };
                    img.onerror = reject;
                    img.src = imageUrl;
                });
            }
            
            setProgress(100, '转换完成');
            const blob = pdf.output('blob');
            showResult([{
                name: 'merged.pdf',
                size: blob.size,
                url: URL.createObjectURL(blob)
            }]);
        } else {
            const results = [];
            for (let i = 0; i < selectedFiles.length; i++) {
                const file = selectedFiles[i];
                const imageUrl = URL.createObjectURL(file);
                
                await new Promise((resolve, reject) => {
                    const img = new Image();
                    img.onload = () => {
                        const pdf = new jsPDF();
                        const pdfWidth = pdf.internal.pageSize.getWidth();
                        const pdfHeight = pdf.internal.pageSize.getHeight();
                        const imgRatio = img.width / img.height;
                        let imgWidth = pdfWidth;
                        let imgHeight = pdfWidth / imgRatio;
                        
                        if (imgHeight > pdfHeight) {
                            imgHeight = pdfHeight;
                            imgWidth = pdfHeight * imgRatio;
                        }
                        
                        const x = (pdfWidth - imgWidth) / 2;
                        const y = (pdfHeight - imgHeight) / 2;
                        
                        pdf.addImage(img, 'JPEG', x, y, imgWidth, imgHeight);
                        URL.revokeObjectURL(imageUrl);
                        
                        const blob = pdf.output('blob');
                        const baseName = file.name.replace(/\.[^/.]+$/, '');
                        results.push({
                            name: baseName + '.pdf',
                            size: blob.size,
                            url: URL.createObjectURL(blob)
                        });
                        
                        setProgress(((i + 1) / selectedFiles.length) * 100, `转换第 ${i + 1}/${selectedFiles.length} 个文件`);
                        resolve();
                    };
                    img.onerror = reject;
                    img.src = imageUrl;
                });
            }
            
            showResult(results);
        }
    } catch (error) {
        setProgress(0, '转换失败');
        alert('转换失败: ' + error.message);
        resetConverter();
    }
}

async function convertPdfToImages() {
    try {
        const file = selectedFiles[0];
        const fileUrl = URL.createObjectURL(file);
        
        setProgress(10, '正在加载PDF...');
        
        const pdf = await pdfjsLib.getDocument({ url: fileUrl, disableWorker: true }).promise;
        const numPages = pdf.numPages;
        const results = [];
        
        for (let i = 1; i <= numPages; i++) {
            setProgress(10 + (i / numPages) * 80, `转换第 ${i}/${numPages} 页`);
            
            const page = await pdf.getPage(i);
            const viewport = page.getViewport({ scale: 2.0 });
            
            const canvas = document.createElement('canvas');
            const context = canvas.getContext('2d');
            canvas.width = viewport.width;
            canvas.height = viewport.height;
            
            await page.render({
                canvasContext: context,
                viewport: viewport
            }).promise;
            
            const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
            const baseName = file.name.replace(/\.[^/.]+$/, '');
            results.push({
                name: `${baseName}_page_${i}.png`,
                size: blob.size,
                url: URL.createObjectURL(blob)
            });
        }
        
        URL.revokeObjectURL(fileUrl);
        setProgress(100, '转换完成');
        showResult(results);
    } catch (error) {
        setProgress(0, '转换失败');
        alert('转换失败: ' + error.message);
        resetConverter();
    }
}

async function convertDocxToText() {
    try {
        const file = selectedFiles[0];
        
        setProgress(20, '正在解析文档...');
        
        const arrayBuffer = await file.arrayBuffer();
        const result = await mammoth.extractRawText({ arrayBuffer });
        
        setProgress(80, '生成文件...');
        
        const text = result.value;
        const blob = new Blob([text], { type: 'text/plain' });
        const baseName = file.name.replace(/\.[^/.]+$/, '');
        
        setProgress(100, '转换完成');
        showResult([{
            name: baseName + '.txt',
            size: blob.size,
            url: URL.createObjectURL(blob)
        }]);
    } catch (error) {
        setProgress(0, '转换失败');
        alert('转换失败: ' + error.message);
        resetConverter();
    }
}

async function convertExcelToCsv() {
    try {
        const file = selectedFiles[0];
        
        setProgress(20, '正在解析Excel...');
        
        const arrayBuffer = await file.arrayBuffer();
        const workbook = XLSX.read(arrayBuffer, { type: 'array' });
        
        setProgress(50, '生成CSV...');
        
        const csvData = [];
        workbook.SheetNames.forEach(sheetName => {
            const worksheet = workbook.Sheets[sheetName];
            const csv = XLSX.utils.sheet_to_csv(worksheet);
            csvData.push({ name: sheetName, data: csv });
        });
        
        const merge = document.getElementById('mergeOption').checked;
        
        if (merge || csvData.length === 1) {
            const combinedCsv = csvData.map(d => `\n=== ${d.name} ===\n${d.data}`).join('\n');
            const blob = new Blob([combinedCsv], { type: 'text/csv' });
            const baseName = file.name.replace(/\.[^/.]+$/, '');
            
            setProgress(100, '转换完成');
            showResult([{
                name: baseName + '.csv',
                size: blob.size,
                url: URL.createObjectURL(blob)
            }]);
        } else {
            const results = csvData.map((d, i) => {
                const blob = new Blob([d.data], { type: 'text/csv' });
                const baseName = file.name.replace(/\.[^/.]+$/, '');
                return {
                    name: `${baseName}_${d.name}.csv`,
                    size: blob.size,
                    url: URL.createObjectURL(blob)
                };
            });
            
            setProgress(100, '转换完成');
            showResult(results);
        }
    } catch (error) {
        setProgress(0, '转换失败');
        alert('转换失败: ' + error.message);
        resetConverter();
    }
}

async function convertCsvToExcel() {
    try {
        const file = selectedFiles[0];
        
        setProgress(20, '正在解析CSV...');
        
        const text = await file.text();
        const workbook = XLSX.read(text, { type: 'string' });
        
        setProgress(50, '生成Excel...');
        
        const blob = XLSX.write(workbook, { bookType: 'xlsx', type: 'blob' });
        const baseName = file.name.replace(/\.[^/.]+$/, '');
        
        setProgress(100, '转换完成');
        showResult([{
            name: baseName + '.xlsx',
            size: blob.size,
            url: URL.createObjectURL(blob)
        }]);
    } catch (error) {
        setProgress(0, '转换失败');
        alert('转换失败: ' + error.message);
        resetConverter();
    }
}

async function convertVideoToAudio() {
    try {
        if (!ffmpegInstance) {
            setProgress(10, '正在加载FFmpeg...');
            ffmpegInstance = new FFmpeg();
            await ffmpegInstance.load();
        }
        
        const file = selectedFiles[0];
        const fileUrl = URL.createObjectURL(file);
        const baseName = file.name.replace(/\.[^/.]+$/, '');
        
        setProgress(30, '正在处理视频...');
        
        ffmpegInstance.FS('writeFile', file.name, await fetchFile(fileUrl));
        
        await ffmpegInstance.run('-i', file.name, '-q:a', '0', '-map', 'a', 'output.mp3');
        
        setProgress(80, '生成音频...');
        
        const data = ffmpegInstance.FS('readFile', 'output.mp3');
        const blob = new Blob([data.buffer], { type: 'audio/mp3' });
        
        ffmpegInstance.FS('unlink', file.name);
        ffmpegInstance.FS('unlink', 'output.mp3');
        URL.revokeObjectURL(fileUrl);
        
        setProgress(100, '转换完成');
        showResult([{
            name: baseName + '.mp3',
            size: blob.size,
            url: URL.createObjectURL(blob)
        }]);
    } catch (error) {
        setProgress(0, '转换失败');
        alert('转换失败: ' + error.message);
        resetConverter();
    }
}

async function fetchFile(url) {
    const response = await fetch(url);
    const data = await response.arrayBuffer();
    return new Uint8Array(data);
}

document.addEventListener('DOMContentLoaded', () => {
    const categoryBtns = document.querySelectorAll('.category-btn');
    categoryBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            categoryBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            const category = btn.dataset.category;
            const toolCards = document.querySelectorAll('.tool-card');
            
            toolCards.forEach(card => {
                if (category === 'all' || card.dataset.category === category) {
                    card.style.display = 'block';
                } else {
                    card.style.display = 'none';
                }
            });
        });
    });
    
    const navLinks = document.querySelectorAll('.nav a');
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const href = link.getAttribute('href');
            document.querySelector(href).scrollIntoView({ behavior: 'smooth' });
        });
    });
});