// Only arrange the examples. Each library owns typography and control styles.
export function sample({ Icons, Status, Name, Save, Segments }) {
  return function Settings(props) {
    return (
      <>
        <div id="icons">
          <Icons />
        </div>
        <div id="statuses">
          <Status />
        </div>
        <div id="project">
          <span>Project name</span>
          <Name />
        </div>
        <div id="settings">
          <Segments record={props.record} />
          <Save />
        </div>
      </>
    )
  }
}

export function activity({ AvatarGroup, Avatar, Pending, Progress, Status, Action }) {
  return function Activity() {
    return (
      <>
        <div className="team-row">
          <strong>Design review</strong>
          <Status />
        </div>
        <div className="team-row">
          <AvatarGroup size={36}>
            <Avatar name="Mei Chen" />
            <Avatar name="Lena Wu" />
            <Avatar name="Rei Li" />
            <Avatar name="Three more" overflowCount={3} />
          </AvatarGroup>
          <Action />
        </div>
        <div className="job">
          <Progress />
          <span>Uploading assets</span>
          <span>68%</span>
        </div>
        <div className="job">
          <Pending />
          <span>Waiting for review</span>
        </div>
      </>
    )
  }
}
