(function () {
  const formularioIds = [
    "formularioEmocional",
    "formularioSaude",
    "formularioDesenvolvimento"
  ];

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let scene;
  let camera;
  let renderer;
  let esferaGrupo = [];

  document.addEventListener("DOMContentLoaded", () => {
    inicializarForms();
    inicializarThree();
  });

  function inicializarForms() {
    const cards = document.querySelectorAll(".card");
    cards.forEach((card) => {
      card.addEventListener("click", () => {
        const alvo = card.getAttribute("data-formulario");
        mostrarFormulario(alvo);
      });
    });

    formularioIds.forEach((id) => {
      const formContainer = document.getElementById(id);
      if (!formContainer) return;

      const fechar = formContainer.querySelector(".formulario__fechar");
      if (fechar) {
        fechar.addEventListener("click", () => esconderFormulario(formContainer));
      }

      const botaoMedia = formContainer.querySelector(".botao-media");
      const resultado = formContainer.querySelector(".resultado");
      const ranges = formContainer.querySelectorAll('input[type="range"]');

      ranges.forEach((range) => {
        const output = range.nextElementSibling;
        if (output && output.tagName === "OUTPUT") {
          output.value = range.value;
          range.addEventListener("input", () => {
            output.value = range.value;
          });
        }
      });

      if (botaoMedia && resultado) {
        botaoMedia.addEventListener("click", () => {
          const media = calcularMedia(formContainer);
          resultado.textContent = `Média: ${media.toFixed(2)}`;
        });
      }
    });
  }

  function mostrarFormulario(id) {
    formularioIds.forEach((formId) => {
      const container = document.getElementById(formId);
      if (!container) return;
      container.hidden = formId !== id ? true : false;
    });

    const alvo = document.getElementById(id);
    if (alvo) {
      alvo.hidden = false;
      alvo.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function esconderFormulario(formContainer) {
    formContainer.hidden = true;
  }

  function calcularMedia(container) {
    const inputs = container.querySelectorAll('input[type="range"]');
    let total = 0;
    let quantidade = 0;

    inputs.forEach((input) => {
      total += Number(input.value);
      quantidade += 1;
    });

    return quantidade ? total / quantidade : 0;
  }

  function inicializarThree() {
    const container = document.getElementById("threejs-canvas");
    if (!container || typeof THREE === "undefined") {
      return;
    }

    const { largura, altura } = obterDimensoes(container);

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(55, largura / altura, 0.1, 100);
    camera.position.set(0, 0, 8);

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(window.devicePixelRatio || 1);
    renderer.setSize(largura, altura);
    container.appendChild(renderer.domElement);

    const luzAmbiente = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(luzAmbiente);

    const luzDirecional = new THREE.DirectionalLight(0xffffff, 0.8);
    luzDirecional.position.set(5, 5, 5);
    scene.add(luzDirecional);

    esferaGrupo = criarEsferas();
    esferaGrupo.forEach((esfera) => scene.add(esfera));

    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("resize", onWindowResize);

    animar();
  }

  function obterDimensoes(container) {
    const bounds = container.getBoundingClientRect();
    let largura = Math.floor(bounds.width);
    let altura = Math.floor(bounds.height);

    if (!largura) {
      largura = container.offsetWidth || container.clientWidth || 600;
    }

    if (!altura) {
      const fallbackAltura = Math.round(largura * 0.75);
      const minimo = container.dataset.minHeight
        ? Number(container.dataset.minHeight)
        : 320;
      altura = Math.max(container.offsetHeight || container.clientHeight || fallbackAltura, minimo);
    }

    return { largura, altura };
  }

  function criarEsferas() {
    const geometria = new THREE.SphereGeometry(1.1, 48, 48);
    const materiais = [
      new THREE.MeshStandardMaterial({ color: 0xff6f91, roughness: 0.4 }),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.35 }),
      new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.3 })
    ];

    const posicoes = [
      new THREE.Vector3(-3, 0, 0),
      new THREE.Vector3(3, 0, 0),
      new THREE.Vector3(0, 3.25, 0)
    ];

    return formularioIds.map((id, indice) => {
      const esfera = new THREE.Mesh(geometria, materiais[indice % materiais.length]);
      esfera.position.copy(posicoes[indice]);
      esfera.name = id;
      esfera.userData = { eixo: new THREE.Vector3(Math.random(), Math.random(), Math.random()).normalize() };
      return esfera;
    });
  }

  function onPointerDown(evento) {
    if (!renderer) return;
    const bounds = renderer.domElement.getBoundingClientRect();
    pointer.x = ((evento.clientX - bounds.left) / bounds.width) * 2 - 1;
    pointer.y = -((evento.clientY - bounds.top) / bounds.height) * 2 + 1;

    raycaster.setFromCamera(pointer, camera);
    const intersecoes = raycaster.intersectObjects(esferaGrupo);

    if (intersecoes.length > 0) {
      const alvo = intersecoes[0].object.name;
      mostrarFormulario(alvo);
    }
  }

  function animar() {
    requestAnimationFrame(animar);

    esferaGrupo.forEach((esfera) => {
      const eixo = esfera.userData.eixo;
      esfera.rotateOnAxis(eixo, 0.01);
    });

    if (renderer && scene && camera) {
      renderer.render(scene, camera);
    }
  }

  function onWindowResize() {
    if (!renderer || !camera) return;

    const container = document.getElementById("threejs-canvas");
    if (!container) return;

    const { largura, altura } = obterDimensoes(container);

    camera.aspect = largura / altura;
    camera.updateProjectionMatrix();
    renderer.setSize(largura, altura);
  }
})();
