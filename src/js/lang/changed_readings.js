function readingOf(control) {
  return control.type == "checkbox" ? control.defaultChecked : control.defaultValue
}

export class ChangedReadings {
  #form
  #moment
  #previous
  #stood

  constructor(form) {
    this.#form = form
  }

  light(moment) {
    const controls = this.#form.elements,
      readings = Array.from(controls, readingOf)

    if (moment != this.#moment) {
      this.#stood = this.#previous ?? readings
      this.#moment = moment
    }

    for (let index = 0; index < controls.length; index++) {
      controls[index].classList.toggle("changed", readings[index] != this.#stood[index])
    }

    this.#previous = readings
  }
}
