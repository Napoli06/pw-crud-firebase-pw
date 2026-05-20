// src/App.js
import React, { useState, useEffect } from "react";
import { db } from "./firebaseConfig";
import {
  collection,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
} from "firebase/firestore";
import "./App.css"; 

function App() {
  // Estados para gerenciar a lista de usuários e os inputs do formulário
  const [users, setUsers] = useState([]);
  const [newName, setNewName] = useState("");
  const [newAge, setNewAge] = useState(0);

  // Referência para a coleção "users" no Firestore
  const usersCollectionRef = collection(db, "users");

  // ==========================================
  // [R]EAD - Escuta o banco de dados em tempo real
  // ==========================================
  useEffect(() => {
    // O onSnapshot fica "assistindo" o Firebase. Se algo mudar lá, ele roda essa função na hora.
    const unsubscribe = onSnapshot(usersCollectionRef, (snapshot) => {
      setUsers(snapshot.docs.map((doc) => ({ ...doc.data(), id: doc.id })));
    });

    // Limpa a conexão com o banco quando o usuário fecha o app
    return () => unsubscribe();
  }, []);

  // ==========================================
  // [C]REATE - Criar um novo usuário
  // ==========================================
  const createUser = async () => {
    if (!newName) return alert("Por favor, insira um nome.");
    
    // Salva no banco. O onSnapshot lá em cima vai perceber e atualizar a tela sozinho!
    await addDoc(usersCollectionRef, { name: newName, age: Number(newAge) });
    
    // Limpa os campos do formulário
    setNewName("");
    setNewAge(0);
  };

  // ==========================================
  // [U]PDATE - Atualizar a idade de um usuário
  // ==========================================
  const updateUserAge = async (id, age) => {
    const userDoc = doc(db, "users", id);
    const newFields = { age: age + 1 }; 
    await updateDoc(userDoc, newFields);
  };

  // ==========================================
  // [D]ELETE - Deletar um usuário
  // ==========================================
  const deleteUser = async (id) => {
    const userDoc = doc(db, "users", id);
    await deleteDoc(userDoc);
  };

  return (
    <div style={{ padding: "20px", fontFamily: "Arial", backgroundColor: "#f9f9f9", minHeight: "100vh" }}>
      <h2>CRUD em Tempo Real com React e Firebase ⚡</h2>

      {/* Formulário de Criação */}
      <div style={{ marginBottom: "20px", background: "#fff", padding: "15px", borderRadius: "8px", boxShadow: "0 2px 4px rgba(0,0,0,0.1)", maxWidth: "400px" }}>
        <h4 style={{ margin: "0 0 10px 0" }}>Adicionar Novo Usuário</h4>
        <input
          type="text"
          placeholder="Nome..."
          value={newName}
          onChange={(event) => setNewName(event.target.value)}
          style={{ marginRight: "10px", padding: "8px", borderRadius: "4px", border: "1px solid #ccc" }}
        />
        <input
          type="number"
          placeholder="Idade..."
          value={newAge || ""}
          onChange={(event) => setNewAge(event.target.value)}
          style={{ marginRight: "10px", padding: "8px", borderRadius: "4px", border: "1px solid #ccc", width: "70px" }}
        />
        <button 
          onClick={createUser} 
          style={{ padding: "8px 15px", backgroundColor: "#007bff", color: "white", border: "none", borderRadius: "4px", cursor: "pointer", fontWeight: "bold" }}
        >
          Salvar
        </button>
      </div>

      <hr style={{ border: "0", borderTop: "1px solid #eee", margin: "20px 0" }} />

      {/* Lista de Usuários */}
      <h3>Lista de Usuários ({users.length})</h3>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "15px" }}>
        {users.map((user) => {
          return (
            <div
              key={user.id}
              style={{
                backgroundColor: "white",
                border: "1px solid #e0e0e0",
                padding: "15px",
                borderRadius: "8px",
                minWidth: "200px",
                boxShadow: "0 2px 4px rgba(0,0,0,0.05)"
              }}
            >
              <h4 style={{ margin: "0 0 5px 0", color: "#333" }}>{user.name}</h4>
              <p style={{ margin: "0 0 15px 0", color: "#666" }}>Idade: <strong>{user.age} anos</strong></p>

              <div style={{ display: "flex", gap: "10px" }}>
                <button 
                  onClick={() => updateUserAge(user.id, user.age)}
                  style={{ padding: "5px 10px", backgroundColor: "#28a745", color: "white", border: "none", borderRadius: "4px", cursor: "pointer", fontSize: "12px" }}
                >
                  +1 Ano
                </button>
                
                <button 
                  onClick={() => deleteUser(user.id)}
                  style={{ padding: "5px 10px", backgroundColor: "#dc3545", color: "white", border: "none", borderRadius: "4px", cursor: "pointer", fontSize: "12px" }}
                >
                  Deletar
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default App;