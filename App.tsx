// App.tsx
// Expo + React Native + Firebase (TypeScript)

import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, Button, FlatList, TouchableOpacity, Modal } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import DateTimePicker from '@react-native-community/datetimepicker';
import 'react-native-gesture-handler';

import { initializeApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { getFirestore, collection, addDoc, getDocs, updateDoc, deleteDoc, doc } from 'firebase/firestore';

// 🔥 Firebase Config (SUBSTITUA PELOS SEUS DADOS)
const firebaseConfig = {
  apiKey: "AIzaSyDy_v7Xx1TjEh2Zr1IrW_mNabI4xt1mvlQ",
  authDomain: "taskflow-31d2e.firebaseapp.com",
  projectId: "taskflow-31d2e",
  storageBucket: "taskflow-31d2e.firebasestorage.app",
  messagingSenderId: "607894738442",
  appId: "1:607894738442:web:82945bbf3f04d5598eb1f3"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const Stack = createStackNavigator();

// ---------------- LOGIN SCREEN ----------------
function LoginScreen({ navigation }: any) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const login = async () => {
    await signInWithEmailAndPassword(auth, email, password);
    navigation.replace('Home');
  };

  const register = async () => {
    await createUserWithEmailAndPassword(auth, email, password);
    navigation.replace('Home');
  };

  return (
    <View style={{ padding: 20 }}>
      <Text>Email</Text>
      <TextInput value={email} onChangeText={setEmail} style={{ borderWidth: 1 }} />
      <Text>Senha</Text>
      <TextInput value={password} onChangeText={setPassword} secureTextEntry style={{ borderWidth: 1 }} />
      <Button title="Login" onPress={login} />
      <Button title="Cadastrar" onPress={register} />
    </View>
  );
}

// ---------------- HOME SCREEN ----------------
function HomeScreen({ navigation }: any) {
  const [tasks, setTasks] = useState<any[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const fetchTasks = async () => {
    const user = auth.currentUser;
    if (!user) return;
    const snapshot = await getDocs(collection(db, 'users', user.uid, 'tasks'));
    const list: any[] = [];
    snapshot.forEach(doc => list.push({ id: doc.id, ...doc.data() }));
    setTasks(list);
  };

  useEffect(() => { fetchTasks(); }, []);

  const confirmDelete = async () => {
    const user = auth.currentUser;
    if (!user || !selectedId) return;
    await deleteDoc(doc(db, 'users', user.uid, 'tasks', selectedId));
    setModalVisible(false);
    fetchTasks();
  };

  return (
    <View style={{ padding: 20 }}>
      <Button title="Nova Tarefa" onPress={() => navigation.navigate('Task')} />
      <Button title="Logout" onPress={() => signOut(auth)} />

      <FlatList
        data={tasks}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={{ marginVertical: 10 }}>
            <Text>{item.title}</Text>
            <Text>{new Date(item.date).toLocaleString()}</Text>

            <Button 
              title="Editar" 
              onPress={() => navigation.navigate('Task', { task: item })} 
            />

            <Button 
              title="Excluir" 
              onPress={() => { 
                setSelectedId(item.id); 
                setModalVisible(true); 
              }} 
            />
          </View>
        )}
      />

      {/* MODAL */}
      <Modal visible={modalVisible} transparent animationType="fade">
        <View style={{ 
          flex: 1, 
          justifyContent: 'center', 
          alignItems: 'center', 
          backgroundColor: 'rgba(0,0,0,0.5)' 
        }}>
          <View style={{ 
            backgroundColor: 'white', 
            padding: 20, 
            borderRadius: 10 
          }}>
            <Text>Tem certeza que deseja excluir?</Text>
            <Button title="Cancelar" onPress={() => setModalVisible(false)} />
            <Button title="Excluir" onPress={confirmDelete} />
          </View>
        </View>
      </Modal>

    </View>
  );
}