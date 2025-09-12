import {Button, Row, Col} from "react-bootstrap";
import {Link, NavLink} from "react-router-dom";
import Banner from "../components/Banner";

export default function ErrorPage(){

	const error404 = {
		title : "404 not found",
		content : "The page you are looking for cannot be found",
		destination : "/",
		buttonLabel : "Back Home"
	}

	return(
		<Row className="text-center">
			<Col>
				<Banner props={error404} />
{/*				<h1>Error 404</h1>
				<p>The page you are looking for cannot be found</p>
				<Button variant="primary" as={NavLink} to="/">Back Home</Button>*/}
			</Col>
		</Row>
		);
}