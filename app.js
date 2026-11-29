const API_URL = "http://3.17.14.170:3000/products";

const productList = document.querySelector("#products");
const addProductForm = document.querySelector("#add-product-form");
const updateProductForm = document.querySelector("#update-product-form");
const cancelUpdateBtn = document.querySelector("#cancel-update");

const updateProductId = document.querySelector("#update-id");
const updateProductName = document.querySelector("#update-name");
const updateProductDescription = document.querySelector("#update-description");
const updateProductPrice = document.querySelector("#update-price");

const searchIdForm = document.querySelector("#search-id-form");
const searchIdInput = document.querySelector("#search-id");
const searchResultBox = document.querySelector("#search-result");
const feedbackBox = document.querySelector("#feedback");

function showFeedback(message) {
  if (!feedbackBox) return;
  feedbackBox.textContent = message;
  feedbackBox.classList.add("show");
  setTimeout(() => {
    feedbackBox.classList.remove("show");
  }, 3500);
}

async function parseResponse(response) {
  const text = await response.text();
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

// Listar todos os produtos (GET /products)
async function fetchProducts() {
  if (!productList) return;

  try {
    const response = await fetch(API_URL);
    const products = await response.json();

    productList.innerHTML = "";

    if (!Array.isArray(products) || products.length === 0) {
      productList.innerHTML = "<p>Nenhum produto cadastrado no momento.</p>";
      return;
    }

    products.forEach((product) => {
      const li = document.createElement("li");
      li.className = "product-item";

      const infoDiv = document.createElement("div");
      infoDiv.innerHTML = `
        <div class="product-id">ID #${product.id}</div>
        <div class="product-name">${product.name}</div>
        <div class="product-desc">${product.description ? product.description : "Sem descrição"}</div>
        <div class="product-price">R$ ${product.price}</div>
      `;

      const actionsDiv = document.createElement("div");
      actionsDiv.className = "product-actions";

      const updateButton = document.createElement("button");
      updateButton.type = "button";
      updateButton.className = "btn-edit";
      updateButton.textContent = "Update";
      updateButton.addEventListener("click", () => {
        updateProductId.value = product.id;
        updateProductName.value = product.name ?? "";
        updateProductDescription.value = product.description ?? "";
        updateProductPrice.value = product.price ?? "";
        updateProductName.focus();
        showFeedback(
          `Editando produto #${product.id}. Altere os campos e clique em "Salvar Alterações".`,
        );
      });

      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.className = "btn-delete";
      deleteButton.textContent = "Delete";
      deleteButton.addEventListener("click", async () => {
        await deleteProduct(product.id);
        await fetchProducts();
        showFeedback(`Produto #${product.id} removido.`);
      });

      actionsDiv.appendChild(updateButton);
      actionsDiv.appendChild(deleteButton);

      li.appendChild(infoDiv);
      li.appendChild(actionsDiv);
      productList.appendChild(li);
    });
  } catch (error) {
    console.error("Erro ao buscar produtos:", error);
    showFeedback("Erro ao carregar produtos do servidor.");
  }
}

// Cadastrar produto (POST /products)
if (addProductForm) {
  addProductForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const name = addProductForm.elements["name"].value.trim();
    const description = addProductForm.elements["description"].value.trim();
    const price = Number(addProductForm.elements["price"].value);

    await addProduct(name, description, price);
    addProductForm.reset();
    await fetchProducts();
    showFeedback("Produto adicionado com sucesso!");
  });
}

async function addProduct(name, description, price) {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ name, description, price }),
  });
  return parseResponse(response);
}

// Atualizar produto (PUT /products/:id)
if (updateProductForm) {
  updateProductForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const id = updateProductId.value.trim();
    const name = updateProductName.value.trim();
    const description = updateProductDescription.value.trim();
    const price = Number(updateProductPrice.value);

    if (!id) {
      showFeedback("Selecione um produto clicando em Update antes de salvar.");
      return;
    }

    await updateProduct(id, name, description, price);
    updateProductForm.reset();
    await fetchProducts();
    showFeedback(`Produto #${id} atualizado com sucesso!`);
  });
}

if (cancelUpdateBtn) {
  cancelUpdateBtn.addEventListener("click", () => {
    updateProductForm.reset();
  });
}

async function updateProduct(id, name, description, price) {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ name, description, price }),
  });
  return parseResponse(response);
}

// Deletar produto (DELETE /products/:id)
async function deleteProduct(id) {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
    },
  });
  return parseResponse(response);
}

// Consultar produto por ID (GET /products/:id)
if (searchIdForm) {
  searchIdForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const id = searchIdInput.value.trim();
    if (!id) return;

    searchResultBox.style.display = "block";
    searchResultBox.innerHTML = "Buscando produto...";

    try {
      const response = await fetch(`${API_URL}/${id}`);
      const data = await response.json();

      const item = Array.isArray(data) ? data[0] : data;

      if (!item) {
        searchResultBox.innerHTML = `<strong>Nenhum produto encontrado com o ID #${id}.</strong>`;
        return;
      }

      searchResultBox.innerHTML = `
        <div><strong>ID:</strong> #${item.id}</div>
        <div><strong>Nome:</strong> ${item.name}</div>
        <div><strong>Descrição:</strong> ${item.description || "Sem descrição"}</div>
        <div><strong>Preço:</strong> R$ ${item.price}</div>
      `;
    } catch (error) {
      console.error("Erro ao consultar por ID:", error);
      searchResultBox.innerHTML = "Erro ao consultar produto por ID.";
    }
  });
}

// Carrega os produtos ao abrir a página
fetchProducts();
