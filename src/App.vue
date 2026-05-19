<template>
  <h1>Input data settings</h1>
  <label for="inputDataSize">Input data size</label>
  <input id="inputDataSize" v-model.number="inputDataSize" type="number" placeholder="Enter a number"></input>
  <hr/>
  <h1>
    Perceptron settings
  </h1>
  <label for="layersCount">Layers count</label>
  <input id="layersCount" min="0" v-model.number="layersCount" type="number" placeholder="Enter a number"></input>
  <hr/>
  <template v-for="(layer, index) in layersCount" :key="index">
    <label :for="'layer' + index">Layer {{ index + 1 }} neurons count</label>
    <input :id="'layer' + index" v-model.number="layers[index]" type="number" placeholder="Enter a number"></input>
    <br/>
  </template>
  <hr/>
  <label for="learningRate">Learning rate</label>
  <input id="learningRate" v-model.number="learningRate" type="number" placeholder="Enter a number"></input>
  <hr/>
  <button @click="train">Train</button>
  x
  <input type="number" v-model.number="epochs" placeholder="Epochs count"></input>

  <h1>Perceptron</h1>
  <div class="perceptron">
    <div class="input-grid" :style="{'--a': inputDataSize}">
      <template v-for="y in inputDataSize" :key="y">
        <div v-for="x in inputDataSize" 
          class="input-cell" 
          :style="{'--x': x, '--y': y, '--v': getValueFromPerceptronInput(x, y)}"
          @click.left="perceptronInput ? perceptronInput.input[y - 1][x - 1] = 1 : null"
          @click.right.prevent="perceptronInput ? perceptronInput.input[y - 1][x - 1] = 0 : null"
        >
        </div>
      </template>
    </div>
    <div class="layers">
      <div v-for="(layer, layerIndex) in weights" :key="layerIndex" class="layer" :style="{'--n': layers[layerIndex]}">
        <div class="layerLabel">Layer {{ layerIndex + 1 }}</div>
        <template v-for="(neuron, neuronIndex) in getLayerSize(layerIndex)" :key="neuron">
          <div 
            class="neuron" 
            :title="'Weights: [' + getNeuronWeights(layerIndex, neuronIndex).join(', ') + ']'"
            :style="{'--v': neuron.value}">
          </div>
        </template>
      </div>
      <div class="layer">
        <div class="layerLabel">Output layer</div>
        <template v-for="(neuron, neuronIndex) in decisionLayerWeights.length" :key="neuronIndex">
          <div 
            class="neuron" 
            :title="'Weights: [' + decisionLayerWeights[neuronIndex].weights.join(', ') + ']'"
            :style="{'--v': neuron.value}">
            {{ getPredictionLabel(neuronIndex) }}
          </div>
        </template>
      </div>
    </div>
    <div class="output">
      <div class="output-cell">Prediction: {{ perceptronInput ? String.fromCharCode(perceptronInput.prediction) : 'N/A' }}</div>
    </div>
    <button @click="addNewDataToDB">Add to DB</button>
  </div>
  <hr/>
  <h1>Data</h1>
  <div class="inputDb-grid">
    <div class="inputDb-cell" v-for="input in inputData" :key="input.prediction">
      <div class="input-grid" 
          :class="{'correct': input.prediction === input.lastPrediction}" 
          :style="{'--a': inputDataSize}">
        <template v-for="(row, y) in input.input" :key="y">
          <div v-for="(cell, x) in row" :key="x" class="input-cell" :style="{'--v': cell}"></div>
        </template>
      </div>
      <div class="prediction">Prediction: {{ String.fromCharCode(input.prediction) }}</div>
      <div class="last-prediction">Last prediction: {{ input.lastPrediction === -1 ? 'N/A' : String.fromCharCode(input.lastPrediction) }}</div>
    </div>
  </div>
  <button @click="clearDB">Clear DB</button>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import { mapWritableState } from 'pinia'
import { usePerceptronStore, type InputData } from './stores/perceptron'

export default defineComponent({
  name: 'App',
  computed: {
    ...mapWritableState(usePerceptronStore, [
      'layersCount',
      'layers',
      'learningRate',
      'epochs',
      'inputDataSize',
      'weights',
      'decisionLayerWeights',
      'possiblePredictions',
      'perceptronInput',
      'inputData',
    ]),
  },
  methods: {
    train() {

    },
    emptyPerceptronInput(): InputData {
      return {
        input: Array.from({ length: this.inputDataSize }, () => Array(this.inputDataSize).fill(0)),
        prediction: -1,
        lastPrediction: -1,
      }
    },
    pickRandomInput() {
        const randomIndex = Math.floor(Math.random() * this.inputData.length);
        this.perceptronInput = this.inputData[randomIndex] ?? this.emptyPerceptronInput();
    },
    getValueFromPerceptronInput(x: number, y: number) {
      if (!this.perceptronInput) return 0;
      return this.perceptronInput.input[y - 1]?.[x - 1] ?? 0;
    },
    getLayerSize(layerIndex: number) {
      return this.layers[layerIndex] ?? 0;
    },
    getNeuronWeights(layerIndex: number, neuronIndex: number) {
      return this.weights[layerIndex]?.[neuronIndex] ?? [];
    },
    getPredictionLabel(predictionIndex: number) {
      const prediction = this.possiblePredictions[predictionIndex];
      return prediction === undefined ? 'N/A' : String.fromCharCode(prediction);
    },
    addNewDataToDB() {
      if (!this.perceptronInput) return;

      let userInput = window.prompt('Enter the character represented by the input data (A, B, C, D, E):');
      let selectedCharCode = userInput ? userInput.charCodeAt(0) : null;
      if(!this.possiblePredictions.includes(selectedCharCode ?? 0)) {
        this.possiblePredictions.push(selectedCharCode ?? 0);
      }
      
      this.inputData.push({
        input: this.perceptronInput.input.map(row => [...row]),
        prediction: selectedCharCode ?? 0,
        lastPrediction: 0,
      });
    },

    load() : boolean {
      return usePerceptronStore().load();
    },

    save() {
      usePerceptronStore().save();
    },

    clearDB() {
      usePerceptronStore().clear();
      this.pickRandomInput();
      this.prepareLayers();
      this.save();
    },

    prepareLayers() {
      // correct number of layers
      if(this.weights.length < this.layersCount) {
        for(let i = this.weights.length; i < this.layersCount; i++) {
          this.weights.push(Array.from({ length: this.layers[i] ?? 0 }, () => []));
        }
      }
      else if(this.weights.length > this.layersCount) {
        this.weights.splice(this.layersCount);
      }

      // correct number of neurons in each layer
      for(let i = 0; i < this.weights.length; i++) {
        const layerWeights = this.weights[i];
        const layerSize = this.layers[i] ?? 0;

        if(!layerWeights) {
          throw new Error(`Layer ${i} weights are not initialized`);
        }
        if(layerWeights.length < layerSize) {
          layerWeights.push(...Array.from({ length: layerSize - layerWeights.length }, () => []));
        }
        else if(layerWeights.length > layerSize) {
          layerWeights.splice(layerSize);
        }
      }

      // correct number of weights for each neuron
      for(let i = 0; i < this.weights.length; i++) {
        const layerWeights = this.weights[i];

        if(!layerWeights) {
          throw new Error(`Layer ${i} weights are not initialized`);
        }

        for(let j = 0; j < layerWeights.length; j++) {
          const neuronWeights = layerWeights[j];

          if(!neuronWeights) {
            throw new Error(`Neuron ${j} in layer ${i} weights are not initialized`);
          }
          const expectedWeightsCount = i === 0 ? this.inputDataSize * this.inputDataSize : this.layers[i - 1] ?? 0;
          if(neuronWeights.length < expectedWeightsCount) {
            neuronWeights.push(...Array(expectedWeightsCount - neuronWeights.length).fill(0));
          }
          else if(neuronWeights.length > expectedWeightsCount) {
            neuronWeights.splice(expectedWeightsCount);  
          }
        }
      }

      // correct number of neurons in decision layer
      if(this.decisionLayerWeights.length < this.possiblePredictions.length) {
        this.decisionLayerWeights.push(...Array.from({ length: this.possiblePredictions.length - this.decisionLayerWeights.length }, () => ({ value: 0, weights: [] })));
      }
      else if(this.decisionLayerWeights.length > this.possiblePredictions.length) {
        this.decisionLayerWeights.splice(this.possiblePredictions.length);  
      }

      // correct number of weights for each neuron in decision layer
      for(let i = 0; i < this.decisionLayerWeights.length; i++) {
        const neuronWeights = this.decisionLayerWeights[i].weights;
        if(!neuronWeights) {
          throw new Error(`Neuron ${i} in decision layer weights are not initialized`);
        }
        const expectedWeightsCount = this.layers[this.layers.length - 1] ?? 0;
        if(neuronWeights.length < expectedWeightsCount) {
          neuronWeights.push(...Array(expectedWeightsCount - neuronWeights.length).fill(0));
        }
        else if(neuronWeights.length > expectedWeightsCount) {
          neuronWeights.splice(expectedWeightsCount);  
        }
      }


    }
  },
  mounted() {
    if(!this.load())
    {
      this.pickRandomInput();
      this.prepareLayers();
    }
    else {
      this.prepareLayers();
    }

    this.save();

    this.$watch(
      () => ({
        layersCount: this.layersCount,
        layers: this.layers,
        learningRate: this.learningRate,
        epochs: this.epochs,
        inputDataSize: this.inputDataSize,
        weights: this.weights,
        decisionLayerWeights: this.decisionLayerWeights,
        possiblePredictions: this.possiblePredictions,
        perceptronInput: this.perceptronInput,
        inputData: this.inputData,
      }),
      () => this.save(),
      { deep: true },
    );
  },
})
</script>

<style scoped>

.input-grid {
  display: grid;
  grid-template-columns: repeat(var(--a), 20px);
  grid-template-rows: repeat(var(--a), 20px);
  gap: 2px;
}
.input-cell {
  width: 20px;
  height: 20px;
  background-color: rgba(0, 0, 255, var(--v));
  outline: 1px solid black;
}

.perceptron {
  display: flex;
}
.perceptron .layers {
  display: flex;
  gap: 20px;
  margin-left: 20px;
}
.perceptron .layer {
  display: grid;
  grid-template-rows: auto repeat(var(--n), 1fr);
  gap: 10px;
}
.perceptron .neuron {
  width: 0.5rem;
  height: 0.5rem;
  background-color: lightgray;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

</style>
