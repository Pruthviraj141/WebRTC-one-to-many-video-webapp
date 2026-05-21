const video = document.getElementById("video");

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

startBroadcast();