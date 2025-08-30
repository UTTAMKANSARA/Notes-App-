import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  SafeAreaView,
  View,
  TextInput,
  Text,
  TouchableOpacity,
  FlatList,
  Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Define the main App component
const App = () => {
  // Define the Note type
  type Note = {
    id: number;
    text: string;
    timestamp: string;
  };

  // State variables for notes and the new note input
  const [notes, setNotes] = useState<Note[]>([]);
  const [newNote, setNewNote] = useState('');

  // Use a constant for the storage key to avoid typos
  const STORAGE_KEY = '@notes_app:notes';

  // useEffect to load notes from storage when the app starts
  useEffect(() => {
    loadNotes();
  }, []); // The empty array [] ensures this runs only once

  // Function to save notes to AsyncStorage
  const saveNotes = async (notesToSave: Note[]) => {
    try {
      // Convert the notes array to a JSON string before saving
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(notesToSave));
    } catch (e) {
      console.error('Failed to save notes to storage', e);
    }
  };

  // Function to load notes from AsyncStorage
  const loadNotes = async () => {
    try {
      const storedNotes = await AsyncStorage.getItem(STORAGE_KEY);
      // If notes exist, parse them from JSON and update the state
      if (storedNotes !== null) {
        setNotes(JSON.parse(storedNotes));
      }
    } catch (e) {
      console.error('Failed to load notes from storage', e);
    }
  };

  // Function to add a new note
  const addNote = () => {
    // Check if the input is not empty or just whitespace
    if (newNote.trim() === '') {
      Alert.alert('Cannot add empty note', 'Please write something before adding.');
      return;
    }

    // Create a new note object
    const note = {
      id: Date.now(), // Use timestamp as a unique ID
      text: newNote.trim(),
      timestamp: new Date().toISOString(),
    };

    // Add the new note to the beginning of the notes array
    const updatedNotes = [note, ...notes];
    setNotes(updatedNotes);
    setNewNote(''); // Clear the input field
    saveNotes(updatedNotes); // Save the updated list
  };

  // Function to delete a note by its ID
  const deleteNote = (id: number) => {
    // Show a confirmation dialog before deleting
    Alert.alert(
      "Delete Note",
      "Are you sure you want to delete this note?",
      [
        {
          text: "Cancel",
          onPress: () => console.log("Deletion cancelled"),
          style: "cancel"
        },
        {
          text: "OK",
          onPress: () => {
            // Filter out the note with the matching ID
            const updatedNotes = notes.filter((note) => note.id !== id);
            setNotes(updatedNotes);
            saveNotes(updatedNotes); // Save the changes
          }
        }
      ]
    );
  };

  // A component to render each individual note item in the list
  const renderNoteItem = ({ item }: { item: Note }) => (
    <View style={styles.noteItem}>
      <Text style={styles.noteText}>{item.text}</Text>
      <View style={styles.noteFooter}>
        <Text style={styles.noteTimestamp}>
          {new Date(item.timestamp).toLocaleDateString()}
        </Text>
        <TouchableOpacity onPress={() => deleteNote(item.id)}>
          <Text style={styles.deleteButtonText}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    // SafeAreaView ensures content doesn't get cut off by notches/status bars
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>My Notes</Text>
      <TextInput
        style={styles.textInput}
        placeholder="Enter a new note..."
        value={newNote}
        onChangeText={setNewNote}
        multiline
      />
      <TouchableOpacity style={styles.addButton} onPress={addNote}>
        <Text style={styles.addButtonText}>Add Note</Text>
      </TouchableOpacity>
      
      {/* FlatList is an efficient way to render long lists of data */}
      <FlatList
        data={notes}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderNoteItem}
        contentContainerStyle={styles.notesList}
        ListEmptyComponent={() => (
          <View style={styles.emptyListContainer}>
            <Text style={styles.emptyListText}>No notes yet. Add one above!</Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
};

// StyleSheet to define all the styles for the components
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 20,
  },
  textInput: {
    height: 100,
    borderColor: '#CCC',
    borderWidth: 1,
    borderRadius: 8,
    padding: 15,
    fontSize: 16,
    backgroundColor: '#FFF',
    marginBottom: 10,
    textAlignVertical: 'top', // For multiline on Android
  },
  addButton: {
    backgroundColor: '#007AFF', // A common blue for iOS/Android
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3, // For Android shadow
  },
  addButtonText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '600',
  },
  notesList: {
    paddingBottom: 20, // Add padding at the bottom of the list
  },
  noteItem: {
    backgroundColor: '#FFF',
    padding: 20,
    borderRadius: 8,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  noteText: {
    fontSize: 16,
    color: '#333',
    lineHeight: 22,
  },
  noteFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },
  noteTimestamp: {
    fontSize: 12,
    color: '#999',
  },
  deleteButtonText: {
    color: 'red',
    fontSize: 14,
  },
  emptyListContainer: {
    padding: 50,
    alignItems: 'center',
  },
  emptyListText: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
  },
});

export default App;
