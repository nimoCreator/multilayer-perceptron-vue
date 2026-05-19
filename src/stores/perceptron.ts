import { defineStore } from 'pinia'

export interface InputData {
  input: number[][],
  prediction: number,
  lastPrediction: number,
}

export interface Neuron {
  value: number,
  weights: number[],
}

export interface PerceptronState {
  layersCount: number,
  layers: number[],
  learningRate: number,
  epochs: number,
  inputDataSize: number,
  weights: Neuron[][],
  decisionLayerWeights: Neuron[],
  possiblePredictions: number[],
  perceptronInput: InputData | null,
  inputData: InputData[],
}

const STORAGE_KEY = 'mlp-vue-perceptron'

const defaultState = (): PerceptronState => ({
  layersCount: 2,
  layers: [25, 10],
  learningRate: 0.01,
  epochs: 100,
  inputDataSize: 5,
  weights: [],
  decisionLayerWeights: [],
  possiblePredictions: ['A', 'B', 'C', 'D', 'E'].map(c => c.charCodeAt(0)),
  perceptronInput: null,
  inputData: [
    {
      input: [
        [0, 0, 0, 0, 0],
        [0, 1, 1, 1, 0],
        [0, 1, 0, 1, 0],
        [0, 1, 1, 1, 0],
        [0, 1, 0, 1, 0],
      ],
      prediction: 'A'.charCodeAt(0),
      lastPrediction: -1,
    },
    {
      input: [
        [0, 1, 1, 1, 0],
        [0, 1, 0, 1, 0],
        [0, 1, 1, 1, 0],
        [0, 1, 0, 1, 0],
        [0, 1, 0, 1, 0],
      ],
      prediction: 'A'.charCodeAt(0),
      lastPrediction: -1,
    },
  ],
})

export const usePerceptronStore = defineStore('perceptron', {
  state: defaultState,
  actions: {
    load() {
      const rawState = localStorage.getItem(STORAGE_KEY)

      if (!rawState) {
        return false
      }

      try {
        this.$patch(JSON.parse(rawState) as Partial<PerceptronState>)
        return true
      }
      catch {
        localStorage.removeItem(STORAGE_KEY)
        return false
      }
    },
    save() {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.$state))
    },
    clear() {
      localStorage.removeItem(STORAGE_KEY)
      this.$reset()
    },
  },
})
