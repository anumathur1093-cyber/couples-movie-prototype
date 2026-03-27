import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, Image, Dimensions, ActivityIndicator, Modal, TouchableOpacity } from 'react-native';
import Swiper from 'react-native-deck-swiper';
import { db } from './firebaseConfig'; 
import { doc, setDoc, arrayUnion, onSnapshot, collection } from "firebase/firestore";

const TMDB_TOKEN = "PASTE_YOUR_LONG_TOKEN_HERE";

export default function App() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [matchVisible, setMatchVisible] = useState(false);
  const [matchedMovie, setMatchedMovie] = useState(null);

  const sessionId = "couple_room_1"; // Shared room
  const userId = "anurag"; // Your ID

  // 1. Fetch Movies from TMDB
  const fetchMovies = async () => {
    try {
      const response = await fetch(
        'https://api.themoviedb.org/3/movie/popular?language=en-US&page=1',
        {
          headers: {
            accept: 'application/json',
            Authorization: `Bearer ${TMDB_TOKEN}`
          }
        }
      );
      const data = await response.json();
      const formattedMovies = data.results.map(movie => ({
        id: movie.id,
        title: movie.title,
        poster: `https://image.tmdb.org/t/p/w500${movie.poster_path}`
      }));
      setMovies(formattedMovies);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching movies:", error);
    }
  };

  // 2. The Real-Time Listener for Matches
  useEffect(() => {
    fetchMovies();

    // This listens to the "swipes" sub-collection inside your session
    const unsub = onSnapshot(collection(db, "sessions", sessionId, "swipes"), (snapshot) => {
      snapshot.docChanges().forEach((change) => {
        if (change.type === "modified" || change.type === "added") {
          const data = change.doc.data();
          // If there are 2 or more people in the liked_by array, it's a match!
          if (data.liked_by && data.liked_by.length >= 2) {
            setMatchedMovie(data.title);
            setMatchVisible(true);
          }
        }
      });
    });

    return () => unsub();
  }, []);

  // 3. Handle Swipe Right
  const handleSwipeRight = async (index) => {
    const movie = movies[index];
    const movieRef = doc(db, "sessions", sessionId, "swipes", movie.id.toString());

    await setDoc(movieRef, {
      title: movie.title,
      liked_by: arrayUnion(userId)
    }, { merge: true });
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#0000ff" />
        <Text>Loading Movies...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Match Popup */}
      <Modal visible={matchVisible} transparent={true} animationType="fade">
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.matchTitle}>It's a Match! 🎉</Text>
            <Text style={styles.matchSub}>You both want to watch:</Text>
            <Text style={styles.movieName}>{matchedMovie}</Text>
            <TouchableOpacity style={styles.button} onPress={() => setMatchVisible(false)}>
              <Text style={styles.buttonText}>Awesome!</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Swiper
        cards={movies}
        renderCard={(card) => (
          <View style={styles.card}>
            <Image source={{ uri: card.poster }} style={styles.image} />
            <Text style={styles.title}>{card.title}</Text>
          </View>
        )}
        onSwipedRight={handleSwipeRight}
        cardIndex={0}
        backgroundColor={'#f0f0f0'}
        stackSize={3}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  card: { flex: 0.7, borderRadius: 20, justifyContent: 'center', backgroundColor: 'white', marginTop: 50, marginHorizontal: 10, elevation: 5 },
  image: { width: '100%', height: '80%', borderTopLeftRadius: 20, borderTopRightRadius: 20 },
  title: { textAlign: 'center', fontSize: 22, fontWeight: 'bold', padding: 10 },
  modalContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.7)' },
  modalContent: { backgroundColor: 'white', padding: 40, borderRadius: 20, alignItems: 'center' },
  matchTitle: { fontSize: 30, fontWeight: 'bold', color: '#ff4b2b' },
  matchSub: { fontSize: 16, marginVertical: 10 },
  movieName: { fontSize: 22, fontWeight: 'bold', marginBottom: 20 },
  button: { backgroundColor: '#ff4b2b', padding: 10, borderRadius: 10 },
  buttonText: { color: 'white', fontWeight: 'bold' }
});