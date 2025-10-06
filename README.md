# CPU Scheduling Simulator (HTML/CSS/JS)

This is a clean, interactive CPU scheduling algorithm simulator built with plain HTML, CSS, and JavaScript. It supports:

- **First Come First Served (FCFS)** - non-preemptive
- **Shortest Job First (SJF)** - non-preemptive
- **Priority Scheduling** - non-preemptive (lower value = higher priority)
- **Round Robin (RR)** - with configurable quantum

## ✨ Features

- **Interactive Gantt Chart** with timeline axis, hover tooltips, and color-coded process bars
- **Real-time Metrics** showing Completion Time (CT), Turnaround Time (TAT), and Waiting Time (WT)
- **Process Management**: Generate random processes, manually add/edit/delete processes
- **Smooth Animations** and transitions for a modern feel
- **Responsive Design** works on desktop and mobile screens
- **Clean UI** with intuitive controls

## 🚀 How to Run

1. **Open `index.html`** in your browser (double-click or right-click → Open With → Browser)
2. **Choose an algorithm** from the dropdown
3. **(For Round Robin)** Adjust the quantum value
4. **Generate or edit processes**:
   - Click "Generate" to create random processes
   - Click "+ Add" to manually add a process
   - Click "✕" on any process to delete it
   - Edit values directly in the input fields
5. **Click "Simulate"** to see the Gantt chart and metrics
6. **Click "Clear Results"** to reset the output

## 📁 Project Structure

```
OS SEM 3 PROJECT/
├── index.html    # Main UI and structure
├── styles.css    # Clean, responsive styling with animations
├── script.js     # Simulation logic and UI interactions
└── README.md     # This file
```

## 🎯 Metrics Explained

- **CT (Completion Time)**: Time at which process completes execution
- **TAT (Turnaround Time)**: Time from arrival to completion (CT - Arrival)
- **WT (Waiting Time)**: Time spent waiting in ready queue (TAT - Burst)

## 🎨 Interactive Features

- **Hover over Gantt bars** to see detailed timing information
- **Delete individual processes** with the ✕ button
- **Add processes on the fly** without regenerating all
- **Animated UI elements** for smooth user experience
- **Visual feedback** on buttons and inputs

## 📝 Notes & Future Improvements

- Add preemptive variants (SRTF, Preemptive Priority)
- Export results to CSV or JSON
- Save/load process configurations
- Add more metrics (Response Time, CPU Utilization, Throughput)
- Dark mode toggle

---

**Built with vanilla HTML, CSS, and JavaScript** • No frameworks or dependencies required!
