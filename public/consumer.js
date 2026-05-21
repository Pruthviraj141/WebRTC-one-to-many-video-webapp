const video = document.getElementById("video");

async function startConsumer() {

  try {

    const peer = new RTCPeerConnection({
      iceServers: [
        {
          urls: "stun:stun.l.google.com:19302",
        },
      ],
    });

    // IMPORTANT
    peer.addTransceiver("video", {
      direction: "recvonly",
    });

    peer.addTransceiver("audio", {
      direction: "recvonly",
    });

    peer.ontrack = (event) => {

      console.log("TRACK RECEIVED");

      if (event.streams && event.streams[0]) {

        video.srcObject = event.streams[0];
      }
    };

    peer.onconnectionstatechange = () => {

      console.log(
        "Connection State:",
        peer.connectionState
      );
    };

    peer.oniceconnectionstatechange = () => {

      console.log(
        "ICE State:",
        peer.iceConnectionState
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

    const response = await fetch("/consumer", {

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

startConsumer();