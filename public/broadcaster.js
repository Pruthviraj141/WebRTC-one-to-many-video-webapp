const video = document.getElementById("video");
let currentStream = null;
let currentPeer = null;

async function startBroadcast() {

  try {

    const stream =
      await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });

    video.srcObject = stream;

    const peer = new RTCPeerConnection({
      iceServers: [
        {
          urls: "stun:stun.l.google.com:19302",
        },
      ],
    });

    stream.getTracks().forEach((track) => {
      peer.addTrack(track, stream);
    });

    currentStream = stream;
    currentPeer = peer;

    peer.onconnectionstatechange = () => {

      console.log(
        "Connection State:",
        peer.connectionState
      );
    };

    const offer = await peer.createOffer();

    await peer.setLocalDescription(offer);

    await new Promise((resolve) => {

      if (peer.iceGatheringState === "complete") {
        resolve();
      } else {

        function checkState() {

          if (
            peer.iceGatheringState === "complete"
          ) {

            peer.removeEventListener(
              "icegatheringstatechange",
              checkState
            );

            resolve();
          }
        }

        peer.addEventListener(
          "icegatheringstatechange",
          checkState
        );
      }
    });

    const response = await fetch("/broadcast", {

      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        sdp: peer.localDescription,
      }),
    });

    const data = await response.json();

    console.log(data);

    await peer.setRemoteDescription(
      new RTCSessionDescription(data.sdp)
    );

  } catch (err) {

    console.log(err);
  }
}

function stopBroadcast() {
  if (currentStream) {
    currentStream.getTracks().forEach(t => t.stop());
    currentStream = null;
  }
  if (currentPeer) {
    try { currentPeer.close(); } catch (e) {}
    currentPeer = null;
  }
  video.srcObject = null;
}

document.addEventListener('DOMContentLoaded', () => {
  const startBtn = document.getElementById('startBtn');
  const stopBtn = document.getElementById('stopBtn');

  if (startBtn) startBtn.addEventListener('click', async () => {
    startBtn.setAttribute('disabled', '');
    startBtn.classList.add('btn-disabled');
    await startBroadcast();
    if (stopBtn) stopBtn.removeAttribute('disabled');
  });

  if (stopBtn) stopBtn.addEventListener('click', () => {
    stopBroadcast();
    stopBtn.setAttribute('disabled', '');
    stopBtn.classList.add('btn-disabled');
    if (startBtn) { startBtn.removeAttribute('disabled'); startBtn.classList.remove('btn-disabled'); }
  });
});