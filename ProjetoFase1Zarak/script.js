const elements = {
form: document.getElementById("form"),

code: document.getElementById("code"),
description: document.getElementById("description"),
packaging: document.getElementById("packaging"),
qty: document.getElementById("qty"),

category: document.getElementById("category"),
manufacturer: document.getElementById("manufacturer"),
buyer: document.getElementById("buyer"),
family: document.getElementById("family"),
division: document.getElementById("division"),

ean: document.getElementById("ean"),
eanPackaging: document.getElementById("eanPackaging"),
qtyEan: document.getElementById("qtyEan"),
weight: document.getElementById("weight"),
principal: document.getElementById("principal"),

modal: document.getElementById("modal"),
openBtn: document.getElementById("openModal"),
closeBtn: document.getElementById("close"),
saveBtn: document.getElementById("save"),
deleteBtn: document.getElementById("deleteSelected"),
saveProductBtn: document.getElementById("saveProduct"),

tableBody: document.querySelector("#barcodeTablePrincipal tbody")
};

let barcodes = []
let editIndex = null
let selectedIndex = null

function openModal(){
    elements.modal.style.display = "block"
    elements.ean.focus()
}

function closeModal(){
    elements.modal.style.display = "none"
}

elements.openBtn.onclick = function(){
    editIndex = null
    openModal()
}

elements.closeBtn.onclick = closeModal

function validarEAN13(ean){

if(!/^\d{13}$/.test(ean)) return false

let soma = 0

for(let i=0;i<12;i++){
      let num = parseInt(ean[i])
       soma += i % 2 === 0 ? num : num * 3
}

let digito = (10 - (soma % 10)) % 10

 return digito === parseInt(ean[12])
}

function salvarEAN(){
    const novo = {
        ean: elements.ean.value,
        packaging: elements.eanPackaging.value,
        qty: elements.qtyEan.value,
        weight: elements.weight.value,
        principal: elements.principal.checked
    }
    if(!validarEAN13(novo.ean)){
        alert("EAN inválido")
        return
    }
    if(novo.qty < 0 || novo.weight < 0){
        alert("Valores da quantidade/peso no EAN negativos, insira um positivo!")
        return
    }
    const duplicado = barcodes.find((b,i) => b.ean === novo.ean && i !== editIndex)
    if(duplicado){
        alert("EAN já cadastrado")
        return
    }
    if(novo.principal){
        barcodes.forEach(b => b.principal = false)
    }
    if(editIndex !== null){
        barcodes[editIndex] = novo
        editIndex = null
    }else{
        barcodes.push(novo)
    }
    barcodes.sort((a,b) => a.ean.localeCompare(b.ean))
    renderTable()
    elements.ean.value = ""
    elements.qtyEan.value = ""
    elements.weight.value = ""
    elements.principal.checked = false
    closeModal()
}

function deleteEAN(index){
    barcodes.splice(index,1)
    renderTable()

}

function editEAN(index){
    const b = barcodes[index]
    elements.ean.value = b.ean
    elements.eanPackaging.value = b.packaging
    elements.qtyEan.value = b.qty
    elements.weight.value = b.weight
    elements.principal.checked = b.principal
    editIndex = index
    openModal()
}

elements.deleteBtn.onclick = function(){
    if(selectedIndex === null){
        alert("Selecione um EAN primeiro")
        return
    }
    if(!confirm("Deseja excluir este EAN?")){
        return
    }
    barcodes.splice(selectedIndex,1)
    selectedIndex = null
    elements.deleteBtn.disabled = true
    renderTable()
}
elements.saveBtn.onclick = salvarEAN
function renderTable(){
    let rows = ""
    barcodes.forEach((b,i)=>{
        rows += `
       <tr onclick="selectEAN(${i})" ondblclick="editEAN(${i})">
            <td>${b.ean}</td>
            <td>${b.packaging}</td>
            <td>${b.qty}</td>
            <td>${b.weight}</td>
            <td>${b.principal ? "✔" : ""}</td>
        </tr>
        `
    })
    elements.tableBody.innerHTML = rows
    selectedIndex = null
    elements.deleteBtn.disabled = true
}

function selectEAN(index){
    selectedIndex = index
    const rows = document.querySelectorAll("#barcodeTablePrincipal tbody tr")
    rows.forEach(r => r.classList.remove("selected"))
    rows[index].classList.add("selected")
    elements.deleteBtn.disabled = false
}
const fields = [
    elements.ean,
    elements.eanPackaging,
    elements.qtyEan,
    elements.weight,
    elements.principal
]
fields.forEach((field, index) => {
    field.addEventListener("keydown", function(e){
        if(e.key === "Enter"){
            e.preventDefault()
            const next = fields[index + 1]
            if(next){
                next.focus()
            }else{
                salvarEAN()
            }
        }
    })
})
function gerarCodigoProduto(){
    return Math.floor(100000 + Math.random() * 900000).toString()
}
elements.saveProductBtn.onclick = function(){
    const produto = {

        code: gerarCodigoProduto(),
        description: elements.description.value,
        packaging: elements.packaging.value,
        qty: elements.qty.value,
        category: elements.category.value,
        manufacturer: elements.manufacturer.value,
        buyer: elements.buyer.value,
        family: elements.family.value,
        division: elements.division.value,
        barcodes: barcodes
    }

    if(produto.description === ""){
        alert("Informe a descrição do produto!")
        elements.description.focus()
        return
    }
    if(produto.packaging === ""){
        alert("Informe a embalagem!")
        elements.packaging.focus()
        return
    }
    if(produto.category === ""){
        alert("Informe o mercadológico!")
        elements.category.focus()
        return
    }
    if(produto.division === ""){
        alert("Informe a divisão!")
        elements.division.focus()
        return
    }
    if(produto.qty === "" ){
        alert("Informe a quantidade!")
        elements.qty.focus()
        return
    }
    if(produto.code < 0){
        alert("Código do produto não pode ser negativo!")
        return
    }
    if(produto.qty < 0){
        alert("A Quantidade do produto deve ser positiva!")
        elements.qty.focus()
        return
    }

    if(produto.manufacturer === ""){
        alert("Informe o fabricante!")
        elements.manufacturer.focus()
        return
    }
    if(produto.buyer === ""){
        alert("Informe o comprador!")
        elements.buyer.focus()
        return
    }
    if(barcodes.length === 0){
        alert("Cadastre pelo menos um EAN!")
        elements.openBtn.focus()
        return
    }
    console.log("Produto cadastrado:", produto)
    alert("Produto cadastrado com sucesso!")
    elements.form.reset()
    barcodes = []
    renderTable()

}