import {
    HandLandmarker,
    FilesetResolver
} from "@mediapipe/tasks-vision";


const video = document.getElementById("webcam");

const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");


const conexoesMaos = [
    [0, 1], [1, 2], [2, 3], [3, 4],

    [0, 5], [5, 6], [6, 7], [7, 8],

    [0, 9], [9, 10], [10, 11], [11, 12],

    [0, 13], [13, 14], [14, 15], [15, 16],

    [0, 17], [17, 18], [18, 19], [19, 20],

    [5, 9],
    [9, 13],
    [13, 17]
];


let handLandmarker = null;


function desenharEsqueleto(marcos) {

    for (const mao of marcos) {

        ctx.strokeStyle = "#ff0000";

        ctx.lineWidth = 3;

        ctx.shadowColor = "#ff0000";

        ctx.shadowBlur = 10;


        for (const conexao of conexoesMaos) {

            const pontoA =
                mao[conexao[0]];

            const pontoB =
                mao[conexao[1]];


            const xA =
                pontoA.x * canvas.width;

            const yA =
                pontoA.y * canvas.height;


            const xB =
                pontoB.x * canvas.width;

            const yB =
                pontoB.y * canvas.height;


            ctx.beginPath();

            ctx.moveTo(
                xA,
                yA
            );

            ctx.lineTo(
                xB,
                yB
            );

            ctx.stroke();
        }


        for (const ponto of mao) {

            const x =
                ponto.x * canvas.width;

            const y =
                ponto.y * canvas.height;


            ctx.beginPath();

            ctx.arc(
                x,
                y,
                6,
                0,
                Math.PI * 2
            );


            ctx.fillStyle =
                "#ff0000";


            ctx.shadowColor =
                "#ff0000";

            ctx.shadowBlur =
                15;


            ctx.fill();
        }
    }


    ctx.shadowBlur = 0;
}


function ajustarCanvas() {

    canvas.width =
        window.innerWidth;

    canvas.height =
        window.innerHeight;
}


ajustarCanvas();


window.addEventListener(
    "resize",
    ajustarCanvas
);



async function iniciarCamera() {

    try {

        const stream =
            await navigator.mediaDevices.getUserMedia({
                video: true,
                audio: false
            });


        video.srcObject =
            stream;


        video.addEventListener(
            "loadeddata",
            iniciarMediaPipe
        );


    } catch (erro) {

        console.error(
            "Erro ao acessar a câmera:",
            erro
        );

    }
}


async function iniciarMediaPipe() {

    console.log(
        "Iniciando MediaPipe..."
    );


    const vision =
        await FilesetResolver.forVisionTasks(
            "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
        );


    handLandmarker =
        await HandLandmarker.createFromOptions(
            vision,
            {

                baseOptions: {

                    modelAssetPath:
                        "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",

                    delegate: "GPU"
                },


                runningMode: "VIDEO",


                numHands: 2

            }
        );


    console.log(
        "MediaPipe iniciado!"
    );


    detectarMaos();
}


function detectarMaos() {

    if (!handLandmarker) {

        requestAnimationFrame(
            detectarMaos
        );

        return;
    }


    const agora =
        performance.now();


    const resultado =
        handLandmarker.detectForVideo(
            video,
            agora
        );


    ctx.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
    );


    if (
        resultado.landmarks &&
        resultado.landmarks.length > 0
    ) {

        desenharEsqueleto(
            resultado.landmarks
        );

    }


    requestAnimationFrame(
        detectarMaos
    );
}


iniciarCamera();